// Outbound requests to addresses supplied by the public. Every connection, redirects included, is made to an IP
// address that was checked at connect time, so a DNS answer cannot change between the check and the connection.
import { lookup as dnsLookup } from 'node:dns';
import http from 'node:http';
import https from 'node:https';
import { BlockList, isIP, type LookupFunction } from 'node:net';
import { createBrotliDecompress, createGunzip, createInflate } from 'node:zlib';
import { checkUrl, InvalidTarget } from './url.ts';

const blocked4 = new BlockList();
for (const [net, bits] of [
    ['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8], ['169.254.0.0', 16], ['172.16.0.0', 12],
    ['192.0.0.0', 24], ['192.0.2.0', 24], ['192.88.99.0', 24], ['192.168.0.0', 16], ['198.18.0.0', 15],
    ['198.51.100.0', 24], ['203.0.113.0', 24], ['224.0.0.0', 4], ['240.0.0.0', 4],
] as const) blocked4.addSubnet(net, bits, 'ipv4');
blocked4.addAddress('168.63.129.16', 'ipv4'); // cloud platform metadata service on a public-looking address

// IPv6: only global unicast is allowed, which excludes loopback, link-local, unique local, mapped and NAT64 forms.
const global6 = new BlockList();
global6.addSubnet('2000::', 3, 'ipv6');
const blocked6 = new BlockList();
for (const [net, bits] of [['2001::', 32], ['2001:10::', 28], ['2001:20::', 28], ['2001:db8::', 32], ['2002::', 16], ['3fff::', 20]] as const) {
    blocked6.addSubnet(net, bits, 'ipv6');
}

export function isPublicAddress(ip: string): boolean {
    const family = isIP(ip);
    if (family === 4) return !blocked4.check(ip, 'ipv4');
    if (family === 6) return global6.check(ip, 'ipv6') && !blocked6.check(ip, 'ipv6');
    return false;
}

export type FetchError = 'blocked' | 'dns' | 'timeout' | 'tls' | 'connect' | 'too_many_redirects';

export class SafeFetchError extends Error {
    code: FetchError;
    constructor(code: FetchError) {
        super(code);
        this.code = code;
    }
}

export interface FetchOptions {
    method?: 'GET' | 'HEAD';
    timeoutMs?: number;
    maxBytes?: number;
    signal?: AbortSignal;
}

export interface Page {
    status: number;
    headers: Record<string, string>;
    body: string;
    truncated: boolean;
}

/** Overridden only by tests, which have to reach a server on this machine. */
export interface NetPolicy {
    isAllowed(ip: string): boolean;
    checkUrl(url: URL): void;
    resolve(host: string): Promise<{ address: string; family: number }[]>;
}

export const STRICT: NetPolicy = {
    isAllowed: isPublicAddress,
    checkUrl,
    resolve: (host) => new Promise((ok, fail) => dnsLookup(host, { all: true, verbatim: true }, (e, a) => (e ? fail(e) : ok(a)))),
};

export const USER_AGENT = 'AltiqAuditBot/1.0 (+https://www.altiqdesign.com/website-audit)';

export function request(url: URL, opts: FetchOptions = {}, policy: NetPolicy = STRICT): Promise<Page> {
    const { method = 'GET', timeoutMs = 10_000, maxBytes = 2_000_000, signal } = opts;
    try {
        policy.checkUrl(url);
        // Before anything is created: destroying a request that has no error handler yet crashes the process.
        if (signal?.aborted) return Promise.reject(new SafeFetchError('timeout'));
    } catch (error) {
        return Promise.reject(error instanceof InvalidTarget ? new SafeFetchError('blocked') : error);
    }
    const literal = url.hostname.replace(/^\[|\]$/g, '');
    if (isIP(literal) && !policy.isAllowed(literal)) return Promise.reject(new SafeFetchError('blocked'));

    const lookup: LookupFunction = (host, options, callback) => {
        const cb = callback as (e: Error | null, a?: unknown, f?: number) => void;
        policy.resolve(host).then(
            (addresses) => {
                if (!addresses.length) return cb(new SafeFetchError('dns'));
                // One private answer is enough to refuse: the connection could otherwise be steered to it.
                if (!addresses.every((a) => policy.isAllowed(a.address))) return cb(new SafeFetchError('blocked'));
                if ((options as { all?: boolean }).all) return cb(null, addresses);
                cb(null, addresses[0].address, addresses[0].family);
            },
            () => cb(new SafeFetchError('dns'))
        );
    };

    return new Promise<Page>((resolve, reject) => {
        let done = false;
        const finish = (error: Error | null, page?: Page) => {
            if (done) return;
            done = true;
            clearTimeout(timer);
            signal?.removeEventListener('abort', onAbort);
            req.destroy();
            if (error) reject(error);
            else resolve(page as Page);
        };
        const req = (url.protocol === 'https:' ? https : http).request(url, {
            method,
            lookup,
            agent: false, // never reuse a connection made for another host
            headers: { 'user-agent': USER_AGENT, accept: 'text/html,application/xhtml+xml,*/*;q=0.8', 'accept-encoding': 'gzip, deflate, br' },
        });
        const onAbort = () => finish(new SafeFetchError('timeout'));
        const timer = setTimeout(onAbort, timeoutMs);
        signal?.addEventListener('abort', onAbort);

        req.on('error', (e: NodeJS.ErrnoException) => {
            if (e instanceof SafeFetchError) return finish(e);
            finish(new SafeFetchError(/CERT|TLS|SSL|ALTNAME|SELF_SIGNED|UNABLE_TO/.test(e.code ?? '') ? 'tls' : 'connect'));
        });
        req.on('response', (res) => {
            const headers: Record<string, string> = {};
            for (const [k, v] of Object.entries(res.headers)) headers[k] = Array.isArray(v) ? v.join(', ') : (v ?? '');
            const status = res.statusCode ?? 0;
            const page = (body: Buffer[], truncated: boolean): Page => ({ status, headers, body: Buffer.concat(body).toString('utf8'), truncated });
            if (method === 'HEAD') return finish(null, page([], false));

            const encoding = headers['content-encoding'];
            const stream = encoding === 'gzip' ? res.pipe(createGunzip()) : encoding === 'br' ? res.pipe(createBrotliDecompress()) : encoding === 'deflate' ? res.pipe(createInflate()) : res;
            const chunks: Buffer[] = [];
            let size = 0;
            // The limit is on the decompressed size, so a small compressed file cannot expand without bound.
            stream.on('data', (chunk: Buffer) => {
                if (done) return;
                const room = maxBytes - size;
                chunks.push(chunk.length > room ? chunk.subarray(0, room) : chunk);
                size += Math.min(chunk.length, room);
                if (chunk.length >= room) finish(null, page(chunks, true));
            });
            stream.on('end', () => finish(null, page(chunks, false)));
            stream.on('error', () => finish(new SafeFetchError('connect')));
            res.on('error', () => finish(new SafeFetchError('connect')));
        });
        req.end();
    });
}

export interface Followed extends Page {
    finalUrl: URL;
    chain: { url: string; status: number }[];
}

/** Follows up to five redirects, applying every rule again to each destination. */
export async function follow(start: URL, opts: FetchOptions = {}, policy: NetPolicy = STRICT): Promise<Followed> {
    const chain: Followed['chain'] = [];
    let current = start;
    for (let hop = 0; hop <= 5; hop++) {
        const page = await request(current, opts, policy);
        const location = page.headers.location;
        if (page.status < 300 || page.status >= 400 || !location) return { ...page, finalUrl: current, chain };
        chain.push({ url: current.origin + current.pathname, status: page.status });
        try {
            current = new URL(location, current);
        } catch {
            throw new SafeFetchError('connect');
        }
        current.hash = '';
    }
    throw new SafeFetchError('too_many_redirects');
}
