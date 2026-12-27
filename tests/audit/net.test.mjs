import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import http from 'node:http';
import { after, before, test } from 'node:test';
import { gzipSync } from 'node:zlib';
import { follow, isPublicAddress, request, STRICT } from '../../lib/audit/net.ts';
import { InvalidTarget, normalizeTarget } from '../../lib/audit/url.ts';

test('accepts ordinary addresses and drops query and fragment', () => {
    assert.equal(normalizeTarget('example.com.au').href, 'https://example.com.au/');
    assert.equal(normalizeTarget('  http://Example.com/a?token=secret#x ').href, 'http://example.com/a');
});

test('rejects unsafe or invalid addresses', () => {
    for (const bad of ['', 'not a url', 'ftp://example.com', 'file:///etc/passwd', 'javascript:alert(1)', 'localhost', 'http://localhost:80',
        'intranet', 'printer.local', 'db.internal', 'https://user:pass@example.com', 'https://example.com:8080', 'http://[::1]:22', 'http://169.254.169.254/', 'http://2130706433/', 'https://8.8.8.8/', 'http://[2606:4700:4700::1111]/', 'a'.repeat(400)]) {
        assert.throws(() => normalizeTarget(bad), InvalidTarget, bad);
    }
});

test('only public IP addresses are allowed', () => {
    for (const ip of ['0.0.0.0', '10.0.0.1', '100.64.0.1', '127.0.0.1', '169.254.169.254', '172.16.0.1', '172.31.255.255', '192.168.1.1',
        '198.18.0.1', '224.0.0.1', '255.255.255.255', '168.63.129.16', '::', '::1', '::ffff:127.0.0.1', '::ffff:8.8.8.8', '64:ff9b::a9fe:a9fe',
        'fc00::1', 'fd00:ec2::254', 'fe80::1', 'ff02::1', '2002:7f00:1::', '2001:db8::1', 'nonsense']) {
        assert.equal(isPublicAddress(ip), false, ip);
    }
    for (const ip of ['8.8.8.8', '1.1.1.1', '172.32.0.1', '216.150.1.1', '2606:4700:4700::1111']) assert.equal(isPublicAddress(ip), true, ip);
});

test('numeric spellings of loopback are refused before any connection', async () => {
    for (const raw of ['http://2130706433/', 'http://0x7f000001/', 'http://127.1/', 'http://[::ffff:127.0.0.1]/', 'http://169.254.169.254/latest/meta-data/']) {
        await assert.rejects(request(new URL(raw)), { code: 'blocked' }, raw);
    }
});

test('a name resolving to any private address is refused (DNS rebinding)', async () => {
    for (const answers of [[{ address: '127.0.0.1', family: 4 }], [{ address: '93.184.216.34', family: 4 }, { address: '10.0.0.5', family: 4 }]]) {
        await assert.rejects(request(new URL('http://rebind.example.com/'), {}, { ...STRICT, resolve: async () => answers }), { code: 'blocked' });
    }
    await assert.rejects(request(new URL('http://gone.example.com/'), {}, { ...STRICT, resolve: async () => [] }), { code: 'dns' });
});

let server;
let port;
before(async () => {
    server = http.createServer((req, res) => {
        const to = (location) => res.writeHead(302, { location }).end();
        if (req.url === '/to-metadata') return to('http://169.254.169.254/latest/meta-data/');
        if (req.url === '/to-file') return to('file:///etc/passwd');
        if (req.url === '/loop') return to('/loop');
        if (req.url === '/bomb') return res.writeHead(200, { 'content-encoding': 'gzip' }).end(gzipSync(Buffer.alloc(20_000_000)));
        if (req.url === '/slow') return;
        res.end('ok');
    });
    await new Promise((r) => server.listen(0, '127.0.0.1', r));
    port = server.address().port;
});
after(() => {
    server.closeAllConnections();
    server.close();
});

// The test server is on loopback, so it is allowed by name; everything else keeps the real rules.
const local = () => ({
    isAllowed: (ip) => ip === '127.0.0.1' || isPublicAddress(ip),
    checkUrl: (u) => {
        if (u.protocol !== 'http:') throw new InvalidTarget('protocol');
    },
    resolve: async () => [{ address: '127.0.0.1', family: 4 }],
});
const at = (path) => new URL(`http://site.test.example:${port}${path}`);

test('every redirect destination is checked', async () => {
    await assert.rejects(follow(at('/to-metadata'), {}, local()), { code: 'blocked' });
    await assert.rejects(follow(at('/to-file'), {}, local()), { code: 'blocked' });
    await assert.rejects(follow(at('/loop'), {}, local()), { code: 'too_many_redirects' });
});

test('response size is limited after decompression, and slow servers time out', async () => {
    const big = await request(at('/bomb'), { maxBytes: 100_000 }, local());
    assert.equal(big.truncated, true);
    assert.equal(big.body.length, 100_000);
    await assert.rejects(request(at('/slow'), { timeoutMs: 200 }, local()), { code: 'timeout' });
});
