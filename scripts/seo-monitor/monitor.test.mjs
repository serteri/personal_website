import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { disallowRules, internalUrl, run } from './monitor.mjs';

const site = {};
let server, base, stateDir;
const page = (title, body = '', head = '') =>
    `<html><head><title>${title}</title><meta name="description" content="About ${title}"><link rel="canonical" href="CANON">${head}</head><body><main><h1>${title}</h1>${body}</main></body></html>`;

const reset = () => {
    for (const k of Object.keys(site)) delete site[k];
    Object.assign(site, {
        '/': page('Home', '<a href="/a">A</a> <a href="/missing">gone</a> <a href="/old">old</a> <a href="/?invite=SECRET-TOKEN">invite</a> <a href="/admin/x">admin</a>'),
        '/a': page('A', 'first version'),
        '/old': [308, '/older'],
        '/older': [307, '/a'],
        sitemap: ['/', '/a'],
    });
};

before(async () => {
    server = createServer((req, res) => {
        const url = req.url.split('?')[0];
        if (url === '/sitemap.xml') {
            if (site.sitemap === null) return res.writeHead(500).end();
            return res.end(site.sitemap.map((u) => `<url><loc>https://example.test${u}</loc></url>`).join(''));
        }
        if (url === '/robots.txt') return res.end('User-agent: *\nDisallow: /api/\n');
        const entry = site[url];
        if (!entry) return res.writeHead(404).end('nope');
        if (Array.isArray(entry)) return res.writeHead(entry[0], { location: entry[1] }).end();
        res.writeHead(200, { 'content-type': 'text/html' }).end(entry.replace('CANON', `https://example.test${url}`));
    });
    await new Promise((r) => server.listen(0, '127.0.0.1', r));
    base = `http://127.0.0.1:${server.address().port}`;
    stateDir = await mkdtemp(path.join(tmpdir(), 'seo-monitor-'));
    reset();
});
after(async () => {
    server.close();
    await rm(stateDir, { recursive: true, force: true });
});

const go = () => run({ base, canonicalOrigin: 'https://example.test', stateDir, timeoutMs: 3000 });
const codes = (list) => list.map((f) => `${f.code} ${f.url}`).sort();

test('first run reports broken links and redirect chains', async () => {
    const r = await go();
    assert.equal(r.status, 'changed');
    assert.deepEqual(codes(r.newFindings), ['broken_link /missing', 'redirect_chain /old']);
});

test('an identical second run reports nothing', async () => {
    const r = await go();
    assert.equal(r.status, 'unchanged');
    assert.deepEqual([r.counts.new, r.counts.changes, r.counts.ongoing], [0, 0, 2]);
});

test('text, metadata, indexability and sitemap changes are each reported once', async () => {
    site['/a'] = page('A', 'second version');
    assert.deepEqual(codes((await go()).changes), ['content_changed /a']);
    site['/a'] = page('A2', 'second version', '<meta name="robots" content="noindex">');
    const r = await go();
    assert.ok(codes(r.newFindings).includes('noindex_in_sitemap /a'));
    assert.ok(codes(r.changes).includes('title_changed /a') && codes(r.changes).includes('noindex_changed /a'));
    site.sitemap = ['/'];
    assert.ok(codes((await go()).changes).includes('sitemap_removed /a'));
    assert.equal((await go()).status, 'unchanged');
});

test('missing, duplicate and mismatched tags are found', async () => {
    reset();
    site['/'] = page('Same', '<a href="/b">B</a>');
    site['/b'] = '<html><head><title>Same</title><link rel="canonical" href="https://example.test/"></head><body><h1>x</h1><h1>y</h1></body></html>';
    site.sitemap = ['/', '/b'];
    const found = codes((await go()).problems);
    for (const c of ['title_duplicate /', 'description_missing /b', 'h1_multiple /b', 'canonical_mismatch /b']) assert.ok(found.includes(c), c);
});

test('a failed run keeps the last good baseline', async () => {
    const file = path.join(stateDir, 'baseline.json');
    const before = await readFile(file, 'utf8');
    site.sitemap = null;
    const r = await go();
    assert.equal(r.status, 'failed');
    assert.equal(await readFile(file, 'utf8'), before);
});

test('private paths and query tokens are never fetched or stored', async () => {
    assert.equal(internalUrl('/admin/x', base, base), null);
    assert.equal(internalUrl('/book/manage/abc', base, base), null);
    assert.equal(internalUrl('/x?invite=SECRET', base, base), `${base}/x`);
    reset();
    await go();
    for (const f of ['baseline.json', 'report.json', 'summary.md']) assert.doesNotMatch(await readFile(path.join(stateDir, f), 'utf8'), /SECRET-TOKEN/);
});

test('robots rules for other agents are ignored', () => {
    assert.deepEqual(disallowRules('User-agent: Bad\nDisallow: /\n\nUser-agent: *\nDisallow: /api/'), ['/api/']);
});
