// Server-side Turnstile check. Every failure is logged with why, and never with a key, a token or an IP address.
import { isIP } from 'node:net';

export const SITEVERIFY = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

export type BotFailure = 'missing_secret' | 'test_key_in_production' | 'missing_token' | 'timeout' | 'network' | 'http_status' | 'bad_response' | 'rejected' | 'wrong_action' | 'wrong_hostname';

// Cloudflare publishes these test values, so naming which one is configured reveals nothing.
const TEST_SECRETS: Record<string, string> = {
    '1x0000000000000000000000000000000AA': 'official-test-always-passes',
    '2x0000000000000000000000000000000AA': 'official-test-always-fails',
    '3x0000000000000000000000000000000AA': 'official-test-token-spent',
};
const TEST_SITE_KEYS: Record<string, string> = {
    '1x00000000000000000000AA': 'official-test-always-passes',
    '2x00000000000000000000AB': 'official-test-always-fails',
    '1x00000000000000000000BB': 'official-test-always-passes',
    '2x00000000000000000000BB': 'official-test-always-fails',
    '3x00000000000000000000FF': 'official-test-forces-challenge',
};

/** The widget names what it was solved for, so a token from another form or site cannot be used here. */
export const TURNSTILE_ACTION = 'website_audit';
const HOSTNAMES = ['www.altiqdesign.com', 'altiqdesign.com'];

/** A pasted value can arrive with spaces, a line break or quotes around it. Keys contain none of these. */
export const cleanKey = (value: string | undefined) => (value ?? '').trim().replace(/^["']+|["']+$/g, '').trim();

/** The key the page may use. Cloudflare's test keys accept everyone, so production never uses them. */
export function usableSiteKey(env: Record<string, string | undefined>): string {
    const key = cleanKey(env.NEXT_PUBLIC_TURNSTILE_SITE_KEY);
    return env.VERCEL_ENV === 'production' && key in TEST_SITE_KEYS ? '' : key;
}

const kind = (value: string, known: Record<string, string>) => (value ? (known[value] ?? 'other') : 'missing');

export async function verifyTurnstile(
    token: string,
    ip: string,
    env: Record<string, string | undefined>,
    fetcher: typeof fetch = fetch,
    log: (message: string, details: object) => void = console.error
): Promise<boolean> {
    const secret = cleanKey(env.TURNSTILE_SECRET_KEY);
    const fail = (reason: BotFailure, extra: object = {}) => {
        log('Turnstile check failed:', {
            reason,
            ...extra,
            secretKey: kind(secret, TEST_SECRETS),
            secretKeyHadSpacesOrQuotes: (env.TURNSTILE_SECRET_KEY ?? '') !== secret,
            siteKey: kind(cleanKey(env.NEXT_PUBLIC_TURNSTILE_SITE_KEY), TEST_SITE_KEYS),
            tokenFromTestSiteKey: token.includes('DUMMY'),
            environment: env.VERCEL_ENV ?? 'unknown',
            branch: env.VERCEL_GIT_COMMIT_REF ?? 'unknown',
        });
        return false;
    };
    if (!secret) return fail('missing_secret'); // no bot protection configured means no public submissions
    if (env.VERCEL_ENV === 'production' && (secret in TEST_SECRETS || cleanKey(env.NEXT_PUBLIC_TURNSTILE_SITE_KEY) in TEST_SITE_KEYS)) return fail('test_key_in_production');
    if (!token) return fail('missing_token');

    const body = new URLSearchParams({ secret, response: token });
    if (isIP(ip)) body.set('remoteip', ip);
    let res: Response;
    try {
        res = await fetcher(SITEVERIFY, { method: 'POST', body, signal: AbortSignal.timeout(8000) });
    } catch (error) {
        const name = error instanceof Error ? error.name : 'unknown';
        return fail(name === 'TimeoutError' || name === 'AbortError' ? 'timeout' : 'network', { error: name });
    }
    let data: { success?: unknown; 'error-codes'?: unknown; action?: unknown; hostname?: unknown };
    try {
        data = await res.json();
    } catch {
        return fail(res.ok ? 'bad_response' : 'http_status', { status: res.status });
    }
    if (res.ok && data?.success === true) {
        // Enforced in production only: Cloudflare's test keys answer with made-up values.
        if (env.VERCEL_ENV !== 'production') return true;
        if (data.action !== TURNSTILE_ACTION) return fail('wrong_action');
        const host = typeof data.hostname === 'string' && /^[a-z0-9.-]{1,100}$/i.test(data.hostname) ? data.hostname.toLowerCase() : '';
        const expected = env.TURNSTILE_HOSTNAMES?.split(',').map((h) => h.trim().toLowerCase()).filter(Boolean);
        return (expected?.length ? expected : HOSTNAMES).includes(host) ? true : fail('wrong_hostname', { hostname: host });
    }
    // Only Cloudflare's short code names are logged, never anything else from the reply.
    const errorCodes = (Array.isArray(data?.['error-codes']) ? data['error-codes'] : []).filter((c): c is string => typeof c === 'string' && /^[a-z-]{1,40}$/.test(c));
    return fail(res.ok ? 'rejected' : 'http_status', { status: res.status, errorCodes });
}
