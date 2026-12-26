#!/usr/bin/env node
// Deterministic technical SEO monitor for a public site. Node built-ins only, GET requests only, no AI calls.
// Usage and exit codes: see README.md in this folder.
import { createHash } from 'node:crypto';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

const DEFAULT_BASE = 'https://www.altiqdesign.com';
const PRIVATE_PATHS = ['/api/', '/admin', '/dashboard', '/book/manage', '/embed'];
const MAX_HOPS = 5;
const SCHEMA_VERSION = 1;

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
const decode = (s) =>
    s.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (m, e) => {
        if (e[0] !== '#') return ENTITIES[e.toLowerCase()] ?? m;
        const code = e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : Number(e.slice(1));
        return Number.isInteger(code) && code <= 0x10ffff ? String.fromCodePoint(code) : m;
    });
const text = (html) => decode(html.replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();
const attrs = (tag) =>
    Object.fromEntries([...tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)].map((m) => [m[1].toLowerCase(), decode(m[2] ?? m[3])]));
const sha = (s) => createHash('sha256').update(s).digest('hex').slice(0, 16);

export function parseHtml(html) {
    const clean = html.replace(/<!--[\s\S]*?-->/g, '').replace(/<(script|style|noscript|template)\b[\s\S]*?<\/\1>/gi, ' ');
    const metas = [...clean.matchAll(/<meta\b[^>]*>/gi)].map((m) => attrs(m[0]));
    const links = [...clean.matchAll(/<link\b[^>]*>/gi)].map((m) => attrs(m[0]));
    const main = clean.match(/<main\b[^>]*>([\s\S]*)<\/main>/i)?.[1] ?? clean.match(/<body\b[^>]*>([\s\S]*)<\/body>/i)?.[1] ?? clean;
    return {
        title: text(clean.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? ''),
        description: (metas.find((m) => m.name?.toLowerCase() === 'description')?.content ?? '').trim(),
        robots: metas.filter((m) => ['robots', 'googlebot'].includes(m.name?.toLowerCase())).map((m) => m.content?.toLowerCase() ?? '').join(','),
        canonical: links.find((l) => l.rel?.toLowerCase() === 'canonical')?.href ?? '',
        h1: [...clean.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)].map((m) => text(m[1])),
        hrefs: [...clean.matchAll(/<a\b[^>]*>/gi)].map((m) => attrs(m[0]).href).filter(Boolean),
        contentHash: sha(text(main)),
    };
}

/** Internal page URL without query or fragment (so tokens are never stored), or null if it should not be fetched. */
export function internalUrl(href, from, base) {
    let u;
    try {
        u = new URL(href, from);
    } catch {
        return null;
    }
    if (u.origin !== new URL(base).origin) return null;
    if (PRIVATE_PATHS.some((p) => u.pathname === p.replace(/\/$/, '') || u.pathname.startsWith(p.endsWith('/') ? p : `${p}/`))) return null;
    if (/\.(png|jpe?g|webp|gif|svg|ico|pdf|zip|xml|txt|css|js|woff2?)$/i.test(u.pathname)) return null;
    return u.origin + u.pathname;
}

async function fetchChain(url, { timeoutMs }) {
    const chain = [];
    let current = url;
    for (let hop = 0; hop <= MAX_HOPS; hop++) {
        let res;
        for (let attempt = 0; ; attempt++) {
            try {
                res = await fetch(current, { redirect: 'manual', signal: AbortSignal.timeout(timeoutMs), headers: { 'user-agent': 'altiq-seo-monitor/1.0' } });
                if (res.status < 500 || attempt) break;
            } catch (error) {
                if (attempt) return { url, chain, status: 0, error: error.cause?.code ?? error.name, finalUrl: current, body: '', headers: {} };
            }
            await new Promise((r) => setTimeout(r, 500));
        }
        const location = res.headers.get('location');
        if (res.status >= 300 && res.status < 400 && location) {
            await res.body?.cancel();
            chain.push({ status: res.status, from: current });
            current = new URL(location, current).href.split('#')[0].split('?')[0];
            continue;
        }
        return { url, chain, status: res.status, finalUrl: current, body: await res.text(), headers: Object.fromEntries(res.headers) };
    }
    return { url, chain, status: 0, error: 'TOO_MANY_REDIRECTS', finalUrl: current, body: '', headers: {} };
}

// Only the rules for "*"; "*" wildcards and "$" anchors are honoured.
export function disallowRules(robotsTxt, agent = '*') {
    const rules = [];
    let applies = false;
    let inAgents = false;
    for (const line of robotsTxt.split('\n')) {
        const [key, ...rest] = line.replace(/#.*/, '').split(':');
        const value = rest.join(':').trim();
        const k = key.trim().toLowerCase();
        if (k === 'user-agent') {
            const match = value.toLowerCase() === agent.toLowerCase();
            applies = inAgents ? applies || match : match;
            inAgents = true;
        } else if (k) {
            inAgents = false;
            if (applies && k === 'disallow' && value) rules.push(value);
        }
    }
    return rules;
}
export const blocked = (pathname, rules) =>
    rules.some((r) => new RegExp(`^${r.replace(/[.+?^{}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*')}`).test(pathname));

export async function crawl(base, { timeoutMs = 15000, concurrency = 4, maxPages = 200 } = {}) {
    base = new URL(base).origin;
    const sitemapRes = await fetchChain(`${base}/sitemap.xml`, { timeoutMs });
    const robotsRes = await fetchChain(`${base}/robots.txt`, { timeoutMs });
    const listed = [...sitemapRes.body.matchAll(/<loc>\s*([\s\S]*?)\s*<\/loc>/gi)].map((m) => decode(m[1]));
    // A sitemap that names the production origin can still be checked against a preview or local server.
    const sitemap = [...new Set(listed.map((l) => base + new URL(l).pathname))].sort();

    const pages = new Map();
    const sources = new Map(); // target -> set of pages linking to it
    const queue = [...new Set([`${base}/`, ...sitemap])];
    const seen = new Set(queue);
    while (queue.length && pages.size < maxPages) {
        const batch = queue.splice(0, Math.min(concurrency, maxPages - pages.size));
        await Promise.all(
            batch.map(async (url) => {
                const res = await fetchChain(url, { timeoutMs });
                // A redirected URL is recorded as a redirect; its destination is checked under its own address.
                const moved = res.chain.length ? internalUrl(res.finalUrl, url, base) : null;
                if (moved && !seen.has(moved)) {
                    seen.add(moved);
                    queue.push(moved);
                }
                const html = !res.chain.length && res.status === 200 && /text\/html/.test(res.headers['content-type'] ?? '');
                const page = {
                    status: res.status,
                    ...(res.error ? { error: res.error } : {}),
                    redirects: res.chain.map((c) => c.status),
                    finalUrl: res.finalUrl,
                    html,
                };
                if (html) {
                    const { hrefs, ...meta } = parseHtml(res.body);
                    Object.assign(page, meta, { xRobots: (res.headers['x-robots-tag'] ?? '').toLowerCase() });
                    for (const href of hrefs) {
                        const target = internalUrl(href, res.finalUrl, base);
                        if (!target) continue;
                        if (!sources.has(target)) sources.set(target, new Set());
                        sources.get(target).add(url);
                        if (!seen.has(target)) {
                            seen.add(target);
                            queue.push(target);
                        }
                    }
                }
                pages.set(url, page);
            })
        );
    }
    return {
        base,
        sitemapStatus: sitemapRes.status,
        robotsStatus: robotsRes.status,
        rules: robotsRes.status === 200 ? disallowRules(robotsRes.body) : [],
        sitemap,
        truncated: queue.length > 0,
        pages: Object.fromEntries([...pages].sort(([a], [b]) => a.localeCompare(b))),
        sources: Object.fromEntries([...sources].map(([k, v]) => [k, [...v].sort()])),
    };
}

/** Problems visible in a single crawl. Each id is stable across runs so it is only reported once. */
export function findProblems(result, canonicalOrigin) {
    const out = [];
    const rel = (u) => (u.startsWith(result.base) ? u.slice(result.base.length) || '/' : u);
    const add = (severity, code, url, message) => out.push({ id: `${code}|${rel(url)}`, severity, code, url: rel(url), message });

    if (result.sitemapStatus !== 200) add('error', 'sitemap_unavailable', '/sitemap.xml', `Sitemap returned ${result.sitemapStatus}`);
    if (result.robotsStatus !== 200) add('warning', 'robots_unavailable', '/robots.txt', `robots.txt returned ${result.robotsStatus}`);
    if (result.truncated) add('warning', 'crawl_truncated', '/', 'Page limit reached; some pages were not checked');

    const inSitemap = new Set(result.sitemap);
    const groups = { title: new Map(), description: new Map(), h1: new Map() };

    for (const [url, p] of Object.entries(result.pages)) {
        const from = (result.sources[url] ?? []).map(rel).slice(0, 5).join(', ');
        const via = from ? ` (linked from ${from})` : '';
        if (p.status !== 200) {
            add('error', result.sources[url] ? 'broken_link' : 'http_error', url, `Status ${p.status || p.error}${via}`);
            continue;
        }
        if (p.redirects.length > 1) add('warning', 'redirect_chain', url, `${p.redirects.length} redirects (${p.redirects.join(' → ')}) before ${rel(p.finalUrl)}`);
        if (p.redirects.length && inSitemap.has(url)) add('warning', 'sitemap_redirect', url, `Sitemap URL redirects to ${rel(p.finalUrl)}`);
        else if (p.redirects.length === 1 && from) add('info', 'link_redirect', url, `Internal link redirects to ${rel(p.finalUrl)}${via}`);
        if (p.redirects.length || !p.html) continue;

        const noindex = `${p.robots},${p.xRobots}`.includes('noindex');
        if (noindex && inSitemap.has(url)) add('error', 'noindex_in_sitemap', url, 'Page is in the sitemap but marked noindex');
        if (blocked(new URL(url).pathname, result.rules) && inSitemap.has(url)) add('error', 'robots_blocked', url, 'Page is in the sitemap but disallowed by robots.txt');
        if (noindex) continue;

        if (!inSitemap.has(url)) add('info', 'not_in_sitemap', url, `Indexable page is missing from the sitemap${via}`);
        if (!p.title) add('error', 'title_missing', url, 'No <title>');
        if (!p.description) add('warning', 'description_missing', url, 'No meta description');
        if (!p.h1.length) add('error', 'h1_missing', url, 'No H1');
        if (p.h1.length > 1) add('warning', 'h1_multiple', url, `${p.h1.length} H1 headings`);
        if (!p.canonical) add('warning', 'canonical_missing', url, 'No canonical link');
        else {
            const want = canonicalOrigin + new URL(url).pathname;
            const got = new URL(p.canonical, url).href;
            if (got.replace(/\/$/, '') !== want.replace(/\/$/, '')) add('warning', 'canonical_mismatch', url, `Canonical is ${got}, expected ${want}`);
        }
        for (const [kind, value] of [['title', p.title], ['description', p.description], ['h1', p.h1[0]]]) {
            if (value) groups[kind].set(value, [...(groups[kind].get(value) ?? []), url]);
        }
    }
    for (const [kind, map] of Object.entries(groups))
        for (const [value, urls] of map)
            if (urls.length > 1) add('warning', `${kind}_duplicate`, urls[0], `Same ${kind} on ${urls.map(rel).join(', ')}: "${value}"`);

    return out.sort((a, b) => a.id.localeCompare(b.id));
}

export function snapshot(result) {
    const pages = {};
    for (const [url, p] of Object.entries(result.pages)) {
        const key = url.slice(result.base.length) || '/';
        pages[key] = { status: p.status, finalPath: p.finalUrl.replace(result.base, '') || '/', title: p.title, description: p.description, canonical: p.canonical, h1: p.h1, noindex: p.html ? `${p.robots},${p.xRobots}`.includes('noindex') : undefined, contentHash: p.contentHash };
    }
    return { sitemap: result.sitemap.map((u) => u.slice(result.base.length) || '/'), pages };
}

export function diffSnapshots(before, after) {
    const changes = [];
    const add = (code, url, message) => changes.push({ code, url, message });
    const old = new Set(before.sitemap);
    const now = new Set(after.sitemap);
    for (const u of after.sitemap) if (!old.has(u)) add('sitemap_added', u, 'Added to the sitemap');
    for (const u of before.sitemap) if (!now.has(u)) add('sitemap_removed', u, 'Removed from the sitemap');
    for (const [url, p] of Object.entries(after.pages)) {
        const was = before.pages[url];
        if (!was) {
            if (!now.has(url) || old.has(url)) add('page_added', url, 'New page found');
            continue;
        }
        const fields = ['status', 'finalPath', 'title', 'description', 'canonical', 'h1', 'noindex'].filter((f) => JSON.stringify(was[f]) !== JSON.stringify(p[f]));
        for (const f of fields) add(`${f}_changed`, url, `${f}: ${JSON.stringify(was[f]) ?? 'none'} → ${JSON.stringify(p[f]) ?? 'none'}`);
        // Text-only edits, reported only when nothing more specific changed.
        if (!fields.length && was.contentHash !== p.contentHash) add('content_changed', url, 'Main page text changed');
    }
    for (const url of Object.keys(before.pages)) if (!after.pages[url]) add('page_removed', url, 'No longer found');
    return changes;
}

/** A run that could not see the site properly must never replace the baseline. */
export function runFailure(result) {
    if (result.sitemapStatus !== 200 || !result.sitemap.length) return `Sitemap unavailable or empty (status ${result.sitemapStatus})`;
    const all = Object.values(result.pages);
    const unreachable = all.filter((p) => p.status === 0 || p.status >= 500).length;
    if (unreachable > all.length / 4) return `${unreachable} of ${all.length} pages were unreachable`;
    return null;
}

export function buildReport(result, baseline, { canonicalOrigin, now = new Date() }) {
    const problems = findProblems(result, canonicalOrigin);
    const failure = runFailure(result);
    const known = new Set((baseline?.problems ?? []).map((p) => p.id));
    const current = new Set(problems.map((p) => p.id));
    const newFindings = problems.filter((p) => !known.has(p.id));
    const resolved = failure ? [] : (baseline?.problems ?? []).filter((p) => !current.has(p.id));
    const changes = baseline && !failure ? diffSnapshots(baseline.snapshot, snapshot(result)) : [];
    return {
        schemaVersion: SCHEMA_VERSION,
        generatedAt: now.toISOString(),
        base: result.base,
        status: failure ? 'failed' : newFindings.length || changes.length || resolved.length ? 'changed' : 'unchanged',
        ...(failure ? { failure } : {}),
        baselineFrom: baseline?.generatedAt ?? null,
        counts: { pages: Object.keys(result.pages).length, sitemap: result.sitemap.length, new: newFindings.length, ongoing: problems.length - newFindings.length, resolved: resolved.length, changes: changes.length },
        newFindings,
        resolvedFindings: resolved,
        changes,
        problems,
    };
}

export function summarise(r) {
    const lines = [`# SEO monitor: ${r.status}`, '', `${r.base} · ${r.generatedAt}`, r.baselineFrom ? `Compared with the run of ${r.baselineFrom}.` : 'No earlier baseline: every current finding is listed as new.', ''];
    if (r.failure) lines.push(`**Run failed: ${r.failure}. The baseline was not updated.**`, '');
    const c = r.counts;
    lines.push(`Pages checked: ${c.pages} (${c.sitemap} in sitemap). New: ${c.new}. Ongoing: ${c.ongoing}. Resolved: ${c.resolved}. Changes: ${c.changes}.`);
    const block = (title, items, line) => items.length && lines.push('', `## ${title}`, '', ...items.map(line));
    block('New findings', r.newFindings, (f) => `- [${f.severity}] ${f.code} ${f.url}: ${f.message}`);
    block('Resolved', r.resolvedFindings, (f) => `- ${f.code} ${f.url}`);
    block('Changes to public pages', r.changes, (f) => `- ${f.code} ${f.url}: ${f.message}`);
    return lines.join('\n') + '\n';
}

async function save(file, data) {
    await writeFile(`${file}.tmp`, data);
    await rename(`${file}.tmp`, file);
}

export async function run({ base = DEFAULT_BASE, canonicalOrigin = DEFAULT_BASE, stateDir = '.seo-monitor', updateBaseline = true, ...crawlOptions } = {}) {
    await mkdir(stateDir, { recursive: true });
    const baselineFile = path.join(stateDir, 'baseline.json');
    let baseline = null;
    try {
        baseline = JSON.parse(await readFile(baselineFile, 'utf8'));
    } catch (error) {
        if (error.code !== 'ENOENT') throw new Error(`Baseline unreadable (${baselineFile}): ${error.message}`);
    }
    if (baseline && (baseline.schemaVersion !== SCHEMA_VERSION || baseline.base !== new URL(base).origin)) baseline = null;

    const result = await crawl(base, crawlOptions);
    const report = buildReport(result, baseline, { canonicalOrigin });
    await save(path.join(stateDir, 'report.json'), JSON.stringify(report, null, 2));
    await save(path.join(stateDir, 'summary.md'), summarise(report));
    if (updateBaseline && report.status !== 'failed') {
        await save(baselineFile, JSON.stringify({ schemaVersion: SCHEMA_VERSION, base: result.base, generatedAt: report.generatedAt, problems: report.problems, snapshot: snapshot(result) }, null, 2));
    }
    return report;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    try {
        const { values } = parseArgs({
            options: {
                base: { type: 'string' },
                'canonical-origin': { type: 'string' },
                'state-dir': { type: 'string' },
                'no-update-baseline': { type: 'boolean' },
            },
        });
        const report = await run({
            base: values.base,
            canonicalOrigin: values['canonical-origin'],
            stateDir: values['state-dir'],
            updateBaseline: !values['no-update-baseline'],
        });
        // One machine-readable line for a scheduler such as OpenClaw.
        console.log(JSON.stringify({ status: report.status, notify: report.status !== 'unchanged', ...report.counts }));
        process.exitCode = report.status === 'failed' ? 2 : report.status === 'changed' ? 1 : 0;
    } catch (error) {
        console.log(JSON.stringify({ status: 'failed', notify: true, error: error.message }));
        process.exitCode = 2;
    }
}
