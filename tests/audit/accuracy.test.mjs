// Controlled sites with known faults: the report must say exactly what is true of each one.
import assert from 'node:assert/strict';
import http from 'node:http';
import { test } from 'node:test';
import { runAudit } from '../../lib/audit/engine.ts';
import { readLighthouse } from '../../lib/audit/pagespeed.ts';
import { blocked, parseRobots } from '../../lib/audit/robots.ts';
import { categoryStatus, headline, priorities } from '../../lib/audit/summary.ts';

const GOOD_HEAD = `<title>Acme Plumbing Brisbane</title><meta name="description" content="Plumbing in Brisbane."><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="canonical" href="/">
<meta property="og:title" content="a"><meta property="og:description" content="b"><meta property="og:image" content="/i.png"><script type="application/ld+json">{}</script>`;
const TEXT = 'We fix blocked drains, hot water systems and leaking taps across the northern suburbs of Brisbane, seven days a week. '.repeat(3);
const page = (body = '', head = GOOD_HEAD) => `<!doctype html><html lang="en-AU"><head>${head}</head><body><main><h1>Plumber</h1><p>${TEXT}</p><a href="/contact">Contact us</a><a href="tel:+61730000000">Call</a>${body}</main></body></html>`;
const text = (body, type = 'text/plain') => ({ status: 200, type, body });
const SITE = { '/': text(page(), 'text/html'), '/contact': text(page(), 'text/html'), '/robots.txt': text('User-agent: *\nDisallow: /admin\n'), '/sitemap.xml': text('<urlset></urlset>', 'application/xml'), '/i.png': text('x', 'image/png') };

const fullLighthouse = () => ({
    categories: { performance: { score: 0.95 }, accessibility: { score: 1, auditRefs: [] }, seo: { score: 1 }, 'best-practices': { score: 1 } },
    audits: { 'largest-contentful-paint': { numericValue: 1500 }, 'cumulative-layout-shift': { numericValue: 0 }, 'total-blocking-time': { numericValue: 50 }, 'target-size': { score: 1 } },
});

async function audit(routes, { lhr = fullLighthouse(), path = '/' } = {}) {
    const seen = [];
    const server = http.createServer((req, res) => {
        seen.push(`${req.method} ${req.url}`);
        let r = routes[req.url] ?? routes[req.url.split('?')[0]] ?? { status: 404, type: 'text/html', body: 'no' };
        if (typeof r === 'function') r = r(req);
        res.writeHead(r.status, { 'content-type': r.type ?? 'text/plain', ...r.headers }).end(r.body ?? '');
    });
    await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
    const policy = { isAllowed: () => true, checkUrl: () => {}, resolve: async () => [{ address: '127.0.0.1', family: 4 }] };
    try {
        const report = await runAudit(new URL(`http://fixture.test:${server.address().port}${path}`), { pageSpeed: async () => (lhr ? { ok: true, lhr } : { ok: false, reason: 'PageSpeed could not load this page.' }), policy });
        // The fixtures are served over plain HTTP, which the audit correctly reports whenever a page loads.
        if (report.pagesChecked) assert.ok(report.findings.some((f) => f.id === 'no-https'));
        report.findings = report.findings.filter((f) => f.id !== 'no-https');
        return { report, seen, ids: report.findings.map((f) => f.id).sort(), unknown: report.notChecked.map((n) => `${n.check}: ${n.reason}`).join('\n') };
    } finally {
        server.close();
    }
}

test('healthy website: no findings, and only the browser checks are left open', async () => {
    const { report, ids, unknown } = await audit(SITE);
    assert.deepEqual(ids, [], JSON.stringify(report.findings));
    assert.equal(report.partial, false);
    assert.equal(headline(report), 'The completed checks found no problems.');
    assert.equal(unknown.split('\n').length, 4);
    assert.equal(categoryStatus(report, 'performance').state, 'clear');
    assert.equal(categoryStatus(report, 'mobile').state, 'partly');
});

test('missing SEO metadata is reported, and optional items stay suggestions', async () => {
    const { report, ids } = await audit({ ...SITE, '/': text(page('', '<meta name="viewport" content="width=device-width">'), 'text/html') });
    for (const id of ['no-title', 'no-description', 'no-canonical', 'jsonld-none', 'open-graph']) assert.ok(ids.includes(id), id);
    for (const f of report.findings) if (['no-canonical', 'jsonld-none', 'open-graph'].includes(f.id)) assert.equal(f.kind, 'recommendation');
    assert.equal(priorities(report)[0].id, 'no-title');
});

test('a missing phone number is a minor suggestion, never a fault', async () => {
    const body = page().replace('<a href="tel:+61730000000">Call</a>', '');
    const { report } = await audit({ ...SITE, '/': text(body, 'text/html') });
    assert.deepEqual(report.findings.map((f) => [f.id, f.severity, f.kind]), [['no-phone', 'low', 'recommendation']]);
    assert.equal(headline(report), 'No confirmed problems found in the completed checks. 1 suggestion to consider.');
    assert.equal(priorities(report).length, 0);
});

test('broken internal links: only real 404s, with evidence, and query links are not followed', async () => {
    const links = '<a href="/gone">a</a><a href="/head-lies">b</a><a href="/cart?add-to-cart=5">c</a><img src="/_next/image?url=a&w=64" alt="">';
    const { report, seen, unknown } = await audit({
        ...SITE, '/': text(page(links), 'text/html'),
        '/head-lies': (req) => ({ status: req.method === 'HEAD' ? 404 : 200 }),
        '/_next/image?url=a&w=64': text('x', 'image/png'),
    });
    const f = report.findings.find((x) => x.id === 'broken-links');
    assert.match(f.evidence, /\/gone \(status 404\)/);
    assert.doesNotMatch(f.evidence, /head-lies/);
    assert.ok(!report.findings.some((x) => x.id === 'broken-resources'), 'an image address with a query was wrongly reported');
    assert.ok(!seen.some((s) => s.includes('add-to-cart')));
    assert.match(unknown, /1 link\(s\) with a “\?”/);
});

test('temporary server errors and refusals are inconclusive, not broken links', async () => {
    let flaky = 0;
    const { ids, unknown } = await audit({
        ...SITE, '/': text(page('<a href="/down">a</a><a href="/limited">b</a><a href="/flaky">c</a>'), 'text/html'),
        '/down': { status: 502 }, '/limited': { status: 429 }, '/flaky': () => ({ status: ++flaky < 3 ? 500 : 200 }),
    });
    assert.ok(!ids.includes('broken-links'));
    assert.match(unknown, /1 link or file check\(s\): server error/);
    assert.match(unknown, /1 link or file check\(s\): refused/);
});

test('bot-blocked website: nothing is claimed about the page', async () => {
    const { report, ids, unknown } = await audit({ ...SITE, '/': { status: 403, type: 'text/html', body: 'blocked' } }, { lhr: null });
    assert.ok(!ids.some((i) => ['http-error', 'no-title', 'no-contact', 'unreachable'].includes(i)), ids.join());
    assert.match(unknown, /status 403/);
    assert.equal(headline(report), 'We could not check this page.');
    for (const c of ['seo', 'conversion', 'accessibility', 'performance']) assert.ok(['not_checked', 'suggestions'].includes(categoryStatus(report, c).state), c);
});

test('JavaScript-rendered website: content checks are inconclusive', async () => {
    const shell = '<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width"><script src="/app.js"></script></head><body><div id="root"></div></body></html>';
    const { report, ids, unknown } = await audit({ ...SITE, '/': text(shell, 'text/html'), '/app.js': text('1', 'text/javascript') });
    for (const id of ['no-title', 'no-h1', 'no-description', 'no-canonical', 'no-contact', 'no-phone', 'no-main', 'jsonld-none']) assert.ok(!ids.includes(id), id);
    assert.match(unknown, /Headings and structured data: .*JavaScript/);
    assert.equal(categoryStatus(report, 'conversion').state, 'not_checked');
    assert.equal(categoryStatus(report, 'seo').state === 'clear', false);
});

test('missing robots.txt and sitemap are suggestions; inaccessible ones are unknown', async () => {
    const none = await audit({ ...SITE, '/robots.txt': { status: 404 }, '/sitemap.xml': { status: 404 } });
    assert.deepEqual(none.ids, ['no-robots', 'no-sitemap']);
    assert.ok(none.report.findings.every((f) => f.kind === 'recommendation'));
    const failing = await audit({ ...SITE, '/': text(page('<a href="/gone">a</a>'), 'text/html'), '/robots.txt': { status: 503 }, '/sitemap.xml': { status: 403 } });
    assert.deepEqual(failing.ids, []);
    assert.match(failing.unknown, /robots\.txt: .*503.*unknown/);
    assert.match(failing.unknown, /Sitemap: .*403/);
    assert.ok(!failing.seen.some((s) => s.includes('/gone')), 'links were followed although the rules were unknown');
});

test('conflicting robots.txt rules: the longest match wins and Allow wins a tie', async () => {
    const rules = parseRobots('User-agent: *\nDisallow: /\n\nUser-agent: AltiqAuditBot\nUser-agent: other\nDisallow: /shop\nAllow: /shop/open\nDisallow: /tie\nAllow: /tie\n', 'AltiqAuditBot');
    assert.deepEqual(['/', '/shop/x', '/shop/open/1', '/tie'].map((p) => blocked(p, rules)), [false, true, false, false]);
    const open = await audit({ ...SITE, '/robots.txt': text('User-agent: *\nDisallow: /\nAllow: /$\nAllow: /contact\nAllow: /sitemap.xml\n') });
    assert.equal(open.report.pagesChecked, 1);
    const shut = await audit({ ...SITE, '/robots.txt': text('User-agent: *\nDisallow: /\n') });
    assert.equal(shut.report.pagesChecked, 0);
    assert.ok(!shut.seen.some((s) => s === 'GET /'));
});

test('missing Lighthouse data is never a pass', async () => {
    const empty = await audit(SITE, { lhr: { categories: {}, audits: {} } });
    assert.equal(empty.report.partial, true);
    assert.equal(categoryStatus(empty.report, 'performance').state, 'not_checked');
    assert.match(empty.unknown, /Overall performance score/);
    const onlyAccess = readLighthouse({ categories: { accessibility: { score: 1, auditRefs: [] } }, audits: {} });
    assert.equal(categoryStatus({ ...empty.report, ...onlyAccess }, 'performance').state, 'not_checked');
    const middling = fullLighthouse();
    middling.categories.performance.score = 0.72;
    assert.equal(categoryStatus((await audit(SITE, { lhr: middling })).report, 'performance').state, 'partly');
    middling.categories.performance.score = 0.31;
    assert.ok((await audit(SITE, { lhr: middling })).ids.includes('performance-score'));
});

test('unreachable or failing website', async () => {
    const broken = await audit({ ...SITE, '/': { status: 500 } }, { lhr: null });
    assert.ok(broken.ids.includes('http-error'));
    assert.equal(broken.seen.filter((s) => s === 'GET /').length, 2);
    const policy = { isAllowed: () => true, checkUrl: () => {}, resolve: async () => { throw new Error('nx'); } };
    const gone = await runAudit(new URL('http://no-such.test/'), { pageSpeed: async () => ({ ok: false, reason: 'x' }), policy });
    assert.equal(headline(gone), 'We could not reach this website.');
    const hidden = await audit({ ...SITE, '/': { status: 301, headers: { location: 'http://fixture.test:1/' } } });
    assert.ok(!hidden.ids.includes('unreachable'), 'Google loaded the page, so it is not reported as down');
});
