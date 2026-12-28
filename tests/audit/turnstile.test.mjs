import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SITEVERIFY, usableSiteKey, verifyTurnstile } from '../../lib/audit/turnstile.ts';

const SECRET = 'custom-secret-value-123';
const TOKEN = 'visitor-token-456';
const IP = '203.0.113.9';

async function run(env, fetcher, token = TOKEN, ip = IP) {
    const logs = [];
    const ok = await verifyTurnstile(token, ip, env, fetcher, (m, d) => logs.push(`${m} ${JSON.stringify(d)}`));
    const all = logs.join('\n');
    for (const private_ of [SECRET, token, IP].filter(Boolean)) assert.ok(!all.includes(private_), 'log leaks a private value');
    return { ok, log: all };
}

test('sends a form-encoded POST with secret, response and a real IP only', async () => {
    let sent;
    const fetcher = async (url, init) => ((sent = { url, init }), Response.json({ success: true }));
    assert.equal((await run({ TURNSTILE_SECRET_KEY: ` "${SECRET}"\n` }, fetcher)).ok, true);
    assert.equal(sent.url, SITEVERIFY);
    assert.equal(sent.init.method, 'POST');
    assert.ok(sent.init.body instanceof URLSearchParams);
    assert.deepEqual(Object.fromEntries(sent.init.body), { secret: SECRET, response: TOKEN, remoteip: IP });
    await run({ TURNSTILE_SECRET_KEY: SECRET }, fetcher, TOKEN, 'unknown');
    assert.equal(sent.init.body.has('remoteip'), false);
});

test('each failure says why', async () => {
    const env = { TURNSTILE_SECRET_KEY: SECRET, VERCEL_ENV: 'preview', VERCEL_GIT_COMMIT_REF: 'claude/website-audit-engine' };
    const named = (name) => async () => { throw Object.assign(new Error(`${SECRET} ${TOKEN}`), { name }); };
    const cases = [
        [{}, null, /missing_secret.*"secretKey":"missing"/],
        [env, named('TimeoutError'), /"reason":"timeout"/],
        [env, named('TypeError'), /"reason":"network"/],
        [env, async () => new Response('<html>', { status: 502 }), /http_status.*502/],
        [env, async () => new Response('ok'), /bad_response/],
        [env, async () => Response.json({ success: false, 'error-codes': ['invalid-input-secret', `${TOKEN}!`] }), /rejected.*invalid-input-secret.*"branch":"claude\/website-audit-engine"/],
    ];
    for (const [e, fetcher, expected] of cases) {
        const r = await run(e, fetcher);
        assert.equal(r.ok, false);
        assert.match(r.log, expected);
    }
});

test('an empty token is refused and logged without calling Cloudflare', async () => {
    const r = await run({ TURNSTILE_SECRET_KEY: SECRET }, null, '');
    assert.equal(r.ok, false);
    assert.match(r.log, /missing_token/);
});

test('names Cloudflare test keys, which shows a test widget paired with a different secret', async () => {
    const env = { TURNSTILE_SECRET_KEY: SECRET, NEXT_PUBLIC_TURNSTILE_SITE_KEY: '1x00000000000000000000AA' };
    const { log } = await run(env, async () => Response.json({ success: false }), 'XXXX.DUMMY.TOKEN.XXXX');
    assert.match(log, /"siteKey":"official-test-always-passes"/);
    assert.match(log, /"secretKey":"other".*"tokenFromTestSiteKey":true/);
});

test('Cloudflare test keys never work in production', async () => {
    const site = '1x00000000000000000000AA';
    const secret = '1x0000000000000000000000000000000AA';
    for (const env of [{ TURNSTILE_SECRET_KEY: secret }, { TURNSTILE_SECRET_KEY: SECRET, NEXT_PUBLIC_TURNSTILE_SITE_KEY: site }]) {
        const r = await run({ ...env, VERCEL_ENV: 'production' }, async () => Response.json({ success: true }));
        assert.equal(r.ok, false);
        assert.match(r.log, /test_key_in_production/);
    }
    assert.equal(usableSiteKey({ NEXT_PUBLIC_TURNSTILE_SITE_KEY: site, VERCEL_ENV: 'production' }), '');
    assert.equal(usableSiteKey({ NEXT_PUBLIC_TURNSTILE_SITE_KEY: site, VERCEL_ENV: 'preview' }), site);
    assert.equal((await run({ TURNSTILE_SECRET_KEY: secret, VERCEL_ENV: 'preview' }, async () => Response.json({ success: true }))).ok, true);
});

test('in production a token must be for this form on this site', async () => {
    const env = { TURNSTILE_SECRET_KEY: SECRET, VERCEL_ENV: 'production' };
    const answer = (extra) => async () => Response.json({ success: true, action: 'website_audit', hostname: 'www.altiqdesign.com', ...extra });
    assert.equal((await run(env, answer({}))).ok, true);
    assert.equal((await run(env, answer({ hostname: 'altiqdesign.com' }))).ok, true);
    assert.match((await run(env, answer({ action: 'login' }))).log, /wrong_action/);
    assert.match((await run(env, answer({ action: undefined }))).log, /wrong_action/);
    assert.match((await run(env, answer({ hostname: 'evil.example' }))).log, /wrong_hostname.*evil\.example/);
    assert.equal((await run({ ...env, VERCEL_ENV: 'preview' }, answer({ hostname: 'example.com', action: '' }))).ok, true);
});
