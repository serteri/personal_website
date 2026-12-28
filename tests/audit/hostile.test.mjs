import assert from 'node:assert/strict';
/* global process */
import { test } from 'node:test';
import { readHtml } from '../../lib/audit/html.ts';
import { request } from '../../lib/audit/net.ts';
import { blocked, matches } from '../../lib/audit/robots.ts';

test('2 MB of malformed HTML is read quickly', () => {
    for (const unit of ['<a x>', '<a', '<!--', '<!', '<script>', '<title>', '<svg>', '<label>', '<h1>', '<body>', '<img ', '<a href="', '<p x=" ', '<', '</', '&amp;', '<input>', ' \n']) {
        const started = Date.now();
        readHtml(unit.repeat(Math.ceil(2_000_000 / unit.length)));
        assert.ok(Date.now() - started < 3000, `${JSON.stringify(unit)} took ${Date.now() - started} ms`);
    }
});

test('reads ordinary markup, entities and quoted brackets', () => {
    const f = readHtml(`<!doctype html><html lang="en"><head><title>A &amp; B</title><link rel="canonical" href="https://x.com/?a=1&amp;b=2">
<meta name="description" content="1 > 0"><script type="application/ld+json">{"a":"<b>"}</script><script src="/a.js"></script></head>
<body><!-- <h1>no</h1> --><h1>Hello <em>there</em></h1><a href="/c" aria-label="Contact"><svg><title>x</title></svg></a><label>N <input></label></body></html>`);
    assert.equal(f.title, 'A & B');
    assert.equal(f.lang, 'en');
    assert.equal(f.canonical, 'https://x.com/?a=1&b=2');
    assert.equal(f.description, '1 > 0');
    assert.deepEqual(f.h1, ['Hello there']);
    assert.deepEqual(f.links, [{ href: '/c', text: 'Contact' }]);
    assert.deepEqual([f.jsonLdBlocks, f.jsonLdInvalid, f.scripts, f.unlabelledFields], [1, 0, 1, 0]);
});

test('robots wildcards match without backtracking', () => {
    assert.ok(matches('/private/x', '/private'));
    assert.ok(matches('/a/b.pdf', '/*.pdf$'));
    assert.ok(!matches('/a/b.pdf.html', '/*.pdf$'));
    assert.ok(matches('/shop/cart', '/*/cart'));
    assert.ok(!matches('/shop', '/shop$x'));
    const started = Date.now();
    assert.equal(blocked(`/${'a'.repeat(5000)}`, Array(2000).fill({ allow: false, pattern: `/${'*a'.repeat(100)}*b` })), false);
    assert.ok(Date.now() - started < 1000);
});

test('a request started after the deadline is rejected, not crashed', async () => {
    let uncaught;
    const listen = (e) => (uncaught = e);
    process.on('uncaughtException', listen);
    const policy = { isAllowed: () => true, checkUrl: () => {}, resolve: async () => [{ address: '127.0.0.1', family: 4 }] };
    await assert.rejects(request(new URL('http://x.test:9/'), { signal: AbortSignal.abort() }, policy), { code: 'timeout' });
    const during = new AbortController();
    const pending = request(new URL('http://x.test:9/'), { signal: during.signal }, policy);
    during.abort();
    await assert.rejects(pending);
    await new Promise((r) => setTimeout(r, 200));
    process.off('uncaughtException', listen);
    assert.equal(uncaught, undefined);
});
