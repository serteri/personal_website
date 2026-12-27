// Runs one audit: robots.txt, the page, a few of its links, and PageSpeed. Never invents a result: anything that
// could not be observed goes to notChecked.
import { blocked, parseRobots, type Rule } from './robots.ts';
import { readHtml, type PageFacts } from './html.ts';
import { follow, request, SafeFetchError, STRICT, type NetPolicy, type Followed } from './net.ts';
import { readLighthouse, type PageSpeed } from './pagespeed.ts';
import type { AuditReport, Category, Finding, NotChecked, Severity } from './types.ts';

export interface EngineDeps {
    pageSpeed: PageSpeed;
    policy?: NetPolicy;
    now?: () => Date;
    deadlineMs?: number;
}

const MAX_LINKS = 20;
const MAX_RESOURCES = 10;

const FETCH_MESSAGES: Record<string, string> = {
    dns: 'The domain name could not be found.',
    timeout: 'The site did not answer in time.',
    tls: 'The secure (HTTPS) connection failed, which usually means a certificate problem.',
    connect: 'A connection could not be made.',
    too_many_redirects: 'The address redirects more than five times.',
    blocked: 'The address points to a private network, so it was not requested.',
};

const clean = (u: URL) => u.origin + u.pathname;
const AGENT = 'AltiqAuditBot';

// What happened to robots.txt matters as much as what it says.
type Robots = { state: 'found' | 'missing' | 'inaccessible'; rules: Rule[]; body: string; detail: string };

async function inBatches<T>(items: T[], size: number, work: (item: T) => Promise<void>) {
    for (let i = 0; i < items.length; i += size) await Promise.all(items.slice(i, i + size).map(work));
}

export async function runAudit(target: URL, deps: EngineDeps): Promise<AuditReport> {
    const policy = deps.policy ?? STRICT;
    const signal = AbortSignal.timeout(deps.deadlineMs ?? 90_000);
    const findings: Finding[] = [];
    const notChecked: NotChecked[] = [];
    const report: AuditReport = {
        schemaVersion: 1, auditedAt: (deps.now?.() ?? new Date()).toISOString(), url: clean(target), partial: false,
        scores: [], metrics: [], findings, notChecked, pagesChecked: 0, linksChecked: 0,
    };
    const add = (id: string, category: Category, severity: Severity, title: string, evidence: string, why: string, fix: string, kind: Finding['kind'] = 'confirmed') =>
        findings.push({ id, category, severity, kind, title, evidence, why, fix });
    const skip = (category: Category, check: string, reason: string) => notChecked.push({ category, check, reason });
    const browserOnly = () => {
        for (const check of ['Horizontal overflow', 'Mobile navigation behaviour', 'Mobile layout problems']) {
            skip('mobile', check, 'Needs a real browser session, which this audit does not run.');
        }
        skip('conversion', 'Whether calls to action are visible without scrolling', 'Needs a real browser session, which this audit does not run.');
    };

    const robotsFor = new Map<string, Promise<Robots>>();
    const robots = (origin: string) => {
        if (!robotsFor.has(origin)) {
            robotsFor.set(origin, follow(new URL('/robots.txt', origin), { signal, maxBytes: 500_000 }, policy).then(
                (r): Robots => {
                    const none = { rules: [], body: '' };
                    if (r.status === 200 && !/text\/html/.test(r.headers['content-type'] ?? '')) return { state: 'found', rules: parseRobots(r.body, AGENT), body: r.body, detail: '' };
                    if (r.status === 200) return { ...none, state: 'missing', detail: '/robots.txt returned a web page instead of a text file.' };
                    if (r.status === 404 || r.status === 410) return { ...none, state: 'missing', detail: `/robots.txt returned status ${r.status}.` };
                    return { ...none, state: 'inaccessible', detail: `/robots.txt returned status ${r.status}.` };
                },
                (): Robots => ({ state: 'inaccessible', rules: [], body: '', detail: '/robots.txt could not be requested.' })
            ));
        }
        return robotsFor.get(origin)!;
    };
    const allowed = async (u: URL) => !blocked(u.pathname + u.search, (await robots(u.origin)).rules);
    const stopForRobots = (): AuditReport => {
        skip('seo', 'Whole audit', 'The site’s robots.txt asks automated tools not to visit this page, so it was not fetched or sent to PageSpeed.');
        report.partial = true;
        return report;
    };

    if (!(await allowed(target))) return stopForRobots();

    let page: Followed | null = null;
    let fetchFailure = '';
    try {
        page = await follow(target, { signal }, policy);
        // A single server error is often momentary, so it has to happen twice before it is reported.
        if (page.status >= 500 && page.status !== 503) page = await follow(target, { signal }, policy);
    } catch (error) {
        const code = error instanceof SafeFetchError ? error.code : 'connect';
        if (code === 'blocked') throw error; // never pass a private address on to another service
        fetchFailure = code;
        add('unreachable', 'health', 'high', 'Our check could not load the page', FETCH_MESSAGES[code], 'If this is not temporary, visitors and search engines may have the same trouble.', 'Open the site on your phone, then check the domain, certificate and hosting and run the audit again.');
    }

    let facts: PageFacts | null = null;
    let finalUrl = target;
    if (page) {
        finalUrl = page.finalUrl;
        report.url = clean(finalUrl);
        if (!(await allowed(finalUrl))) return stopForRobots();
        if (page.status >= 400) {
            const refused = [401, 403, 429, 503].includes(page.status);
            if (refused) skip('health', 'Page content', `The site answered our automated request with status ${page.status}. It may be blocking or limiting automated tools, so this says nothing about what visitors see.`);
            else add('http-error', 'health', 'high', 'The page returned an error', `HTTP status ${page.status} when we requested it.`, 'Visitors who get this see an error instead of your page, and search engines may stop listing it.', 'Open the address yourself. If it shows an error, restore the page or redirect it to a working one.');
        } else if (!/text\/html|application\/xhtml/.test(page.headers['content-type'] ?? '')) {
            skip('seo', 'Page content', 'The address did not return a web page.');
        } else {
            facts = readHtml(page.body);
            report.pagesChecked = 1;
            if (page.truncated) skip('seo', 'Content beyond 2 MB', 'The page is larger than the size limit.');
        }
        if (page.chain.length > 1) add('redirect-chain', 'health', 'medium', 'The address redirects more than once', [...page.chain.map((c) => `${c.url} (${c.status})`), clean(finalUrl)].join(' → '), 'Each hop adds delay, mostly on mobile.', 'Redirect straight to the final address.');
        if (finalUrl.protocol !== 'https:') add('no-https', 'health', 'high', 'The page is not served over HTTPS', `The final address is ${clean(finalUrl)}.`, 'Browsers label it “Not secure” and form details travel unencrypted.', 'Install a certificate and redirect all HTTP traffic to HTTPS.');
        else if (!page.headers['strict-transport-security']) add('no-hsts', 'health', 'low', 'No HSTS header', 'The response has no Strict-Transport-Security header.', 'A first visit can still be made over an unencrypted connection.', 'Ask your host to send the header once HTTPS works everywhere.', 'recommendation');
    } else {
        skip('seo', 'Titles, descriptions, headings and structured data', 'The page could not be loaded.');
        skip('conversion', 'Contact and enquiry options', 'The page could not be loaded.');
    }

    if (facts) {
        const f = facts;
        // A page built by script has almost no text in its HTML, so "not found" there would prove nothing.
        const scripted = f.textLength < 200 && f.scripts > 0;
        const unseen = 'The page appears to be built by JavaScript, which this audit does not run.';
        if (scripted) {
            for (const [category, check] of [['seo', 'Headings and structured data'], ['accessibility', 'Image descriptions and form labels'], ['conversion', 'Contact and enquiry options']] as const) skip(category, check, unseen);
            if (!f.title || !f.description || !f.canonical) skip('seo', 'Title, description or canonical added by JavaScript', unseen);
        }
        if (scripted && !f.title) { /* inconclusive, listed above */ }
        else if (!f.title) add('no-title', 'seo', 'high', 'The page has no title', 'No <title> text was found.', 'The title is the main line shown in search results and the browser tab.', 'Add a title naming the service and area.');
        else if (f.title.length > 65) add('long-title', 'seo', 'low', 'The title may be cut off in search results', `${f.title.length} characters: “${f.title.slice(0, 120)}”.`, 'Important words at the end may not be shown.', 'Keep the key words within about 60 characters.', 'recommendation');
        if (!f.description && !scripted) add('no-description', 'seo', 'medium', 'No meta description', 'No description meta tag was found in the page’s HTML.', 'Search engines then pick their own text to show under your link.', 'Write one or two sentences saying what you offer and where.');
        if (scripted) { /* inconclusive */ }
        else if (f.h1.length === 0) add('no-h1', 'seo', 'medium', 'No main heading (H1)', 'No <h1> was found in the page’s HTML.', 'The H1 tells visitors and search engines what the page is about.', 'Add one clear H1.');
        else if (f.h1.length > 1) add('many-h1', 'seo', 'low', 'More than one H1', `${f.h1.length} H1 headings were found.`, 'A single main heading makes the page’s subject clearer.', 'Keep one H1 and use H2 for sections.', 'recommendation');
        if (!scripted && f.headingLevels.some((l, i) => i > 0 && l - f.headingLevels[i - 1] > 1)) add('heading-order', 'seo', 'low', 'Heading levels are skipped', 'A heading is followed by one two or more levels deeper.', 'Screen reader users navigate by heading level.', 'Nest headings in order.', 'recommendation');
        if (scripted && !f.canonical) { /* inconclusive */ }
        else if (!f.canonical) add('no-canonical', 'seo', 'low', 'No canonical URL', 'No canonical link was found.', 'It only matters if the same page can be reached at several addresses.', 'Add a canonical link to the preferred address.', 'recommendation');
        else {
            try {
                const bare = (host: string) => host.replace(/^www\./, '');
                if (bare(new URL(f.canonical, finalUrl).hostname) !== bare(finalUrl.hostname)) add('canonical-elsewhere', 'seo', 'high', 'The canonical URL points to another host', `Canonical: ${f.canonical.slice(0, 200)}`, 'Search engines may index that address instead of this page.', 'Point the canonical at this site unless the duplication is intended.');
            } catch {
                add('canonical-invalid', 'seo', 'medium', 'The canonical URL is not valid', 'The canonical link could not be read as an address.', 'It may be ignored.', 'Use a full https address.');
            }
        }
        const directives = `${f.robots},${page!.headers['x-robots-tag'] ?? ''}`.toLowerCase();
        if (/noindex|(^|,)\s*none\b/.test(directives)) add('noindex', 'seo', 'high', 'The page asks search engines not to list it', `Robots directives: ${directives.replace(/^,|,$/g, '').slice(0, 120)}`, 'It will not appear in search results.', 'Remove noindex if this page should be found.');
        if (f.openGraph.length) add('open-graph', 'seo', 'low', 'Social sharing details are incomplete', `Missing: ${f.openGraph.join(', ')}.`, 'Shared links may show a poor or empty preview.', 'Add Open Graph title, description and image.', 'recommendation');
        if (scripted) { /* inconclusive */ }
        else if (f.jsonLdInvalid) add('jsonld-invalid', 'seo', 'medium', 'Structured data cannot be read', `${f.jsonLdInvalid} JSON-LD block(s) are not valid JSON.`, 'Search engines ignore invalid structured data.', 'Fix the syntax and test it with a rich results tool.');
        else if (!f.jsonLdBlocks) add('jsonld-none', 'seo', 'low', 'No JSON-LD structured data', 'No application/ld+json block was found.', 'Structured data can help search engines read details such as your name, area and hours.', 'Add LocalBusiness or Organization data.', 'recommendation');
        if (f.viewport === null) add('no-viewport', 'mobile', 'high', 'No mobile viewport setting', 'No viewport meta tag was found.', 'Phones show a shrunken desktop page.', 'Add <meta name="viewport" content="width=device-width, initial-scale=1">.');
        else if (/user-scalable\s*=\s*no|maximum-scale\s*=\s*1(\.0)?\b/i.test(f.viewport)) add('zoom-disabled', 'accessibility', 'medium', 'Zooming is disabled', `Viewport: ${f.viewport.slice(0, 120)}`, 'People with low vision cannot enlarge the page.', 'Remove user-scalable=no and maximum-scale.');
        if (!scripted && f.imagesWithoutAlt) add('alt-missing', 'accessibility', 'medium', 'Images without alternative text', `${f.imagesWithoutAlt} of ${f.images} images have no alt attribute.`, 'Screen readers cannot say what these images show.', 'Add alt text, or alt="" for decoration.');
        if (!scripted && f.unlabelledFields) add('unlabelled', 'accessibility', 'medium', 'Form fields without labels', `${f.unlabelledFields} field(s) have no associated label.`, 'People using screen readers cannot tell what to enter.', 'Connect a label to each field.');
        if (!f.lang) add('no-lang', 'accessibility', 'low', 'Page language is not declared', 'The <html> element has no lang attribute.', 'Screen readers may use the wrong pronunciation.', 'Add lang="en-AU".');
        if (!scripted && !f.hasMain) add('no-main', 'accessibility', 'low', 'No main landmark', 'No <main> element was found.', 'Keyboard and screen reader users cannot jump to the content.', 'Wrap the main content in <main>.', 'recommendation');

        // Whether these matter depends on how the business takes enquiries, so they are suggestions, not faults.
        if (!scripted) {
            const tel = f.links.some((l) => l.href.startsWith('tel:'));
            const mail = f.links.some((l) => l.href.startsWith('mailto:'));
            const contactLink = f.links.some((l) => /contact|enquir|get in touch/i.test(`${l.text} ${l.href}`));
            const action = f.links.some((l) => /\b(book|quote|enquire|enquiry|call|contact|appointment|get started)\b/i.test(l.text));
            const reachable = tel || mail || contactLink || f.forms > 0;
            if (f.phoneText && !tel) add('phone-not-linked', 'conversion', 'low', 'A phone number is not a tap-to-call link', 'A phone number appears in the text, and this page has no tel: link.', 'Some phones detect numbers by themselves, but a link works everywhere.', 'Make the number a tel: link.', 'recommendation');
            if (!reachable) add('no-contact', 'conversion', 'medium', 'No way to get in touch was found on this page', 'No contact link, email link, phone link or form in this page’s HTML.', 'A visitor who is ready to enquire may not find how to.', 'Add a visible contact or booking option.', 'recommendation');
            else {
                if (!tel && !f.phoneText) add('no-phone', 'conversion', 'low', 'No phone number on this page', 'No phone number or tel: link was found. Another contact option was.', 'This only matters if your customers prefer to ring.', 'If you take calls, add a tap-to-call number.', 'recommendation');
                if (!action && !f.forms) add('no-cta', 'conversion', 'low', 'No obvious next step was found', 'No link reads like “Book”, “Get a quote” or “Contact”, and there is no form.', 'Visitors may be unsure what to do next.', 'Consider one main action and repeat it at the end of the page.', 'recommendation');
            }
        }
    }

    // Links and files referenced by the page, limited in number and to this page only. Only a definite "not found"
    // counts as broken: errors, refusals and silence are reported as inconclusive.
    const linkCheck = async () => {
        if (!facts || !page) return;
        const toUrls = (hrefs: string[]) => [...new Map(hrefs.flatMap((h) => {
            try {
                const u = new URL(h, finalUrl);
                u.hash = '';
                return /^https?:$/.test(u.protocol) && u.href.length <= 2000 ? [[u.href, u] as const] : [];
            } catch {
                return [];
            }
        })).values()];
        if ((await robots(finalUrl.origin)).state === 'inaccessible') {
            skip('seo', 'Internal links and page files', 'robots.txt could not be read, so no further addresses were requested.');
            return;
        }
        const broken: Record<'links' | 'resources', string[]> = { links: [], resources: [] };
        const unsure = { error: 0, refused: 0, silent: 0, robots: 0 };
        const get = (u: URL) => follow(u, { signal, timeoutMs: 8000, maxBytes: 1000 }, policy);
        const probe = async (u: URL, kind: 'links' | 'resources') => {
            if (!(await allowed(u))) return void unsure.robots++;
            try {
                let res = await follow(u, { method: 'HEAD', signal, timeoutMs: 8000 }, policy);
                if (res.status >= 400) res = await get(u); // some servers answer HEAD wrongly
                if (res.status >= 500) res = await get(u); // and a server error may be momentary
                if ([404, 410].includes(res.status)) broken[kind].push(`${u.pathname.slice(0, 150)} (status ${res.status})`);
                else if (res.status >= 500) return void unsure.error++;
                else if (res.status >= 400) return void unsure.refused++;
                if (kind === 'links') report.linksChecked++;
            } catch {
                unsure.silent++;
            }
        };
        const links = toUrls(facts.hrefs).filter((u) => u.origin === finalUrl.origin && u.pathname !== finalUrl.pathname);
        // Following a link with a query string can perform an action (add to cart, log out), so those are left alone.
        const plain = links.filter((u) => !u.search);
        await inBatches(plain.slice(0, MAX_LINKS), 4, (u) => probe(u, 'links'));
        await inBatches(toUrls(facts.resources).slice(0, MAX_RESOURCES), 5, (u) => probe(u, 'resources'));
        const source = `Linked from ${clean(finalUrl).slice(0, 150)}: `;
        if (broken.links.length) add('broken-links', 'seo', 'medium', 'Internal links lead to missing pages', source + broken.links.slice(0, 8).join(', '), 'Visitors who follow them reach a dead end.', 'Restore these pages, redirect them, or update the links.');
        if (broken.resources.length) add('broken-resources', 'health', 'medium', 'Files used by the page are missing', source + broken.resources.slice(0, 8).join(', '), 'Missing images, styles or scripts can spoil how the page looks or works.', 'Restore the files or remove the references.');
        if (unsure.error) skip('seo', `${unsure.error} link or file check(s): server error`, 'The server returned an error twice. It may be temporary, so these are not counted as broken.');
        if (unsure.refused) skip('seo', `${unsure.refused} link or file check(s): refused`, 'The server refused or limited the automated request.');
        if (unsure.silent) skip('seo', `${unsure.silent} link or file check(s): no answer`, 'The request timed out or the connection failed.');
        if (unsure.robots) skip('seo', `${unsure.robots} link or file check(s): excluded`, 'robots.txt asks automated tools not to visit them.');
        if (links.length > plain.length) skip('seo', `${links.length - plain.length} link(s) with a “?” in the address`, 'These were not requested, because following them can perform an action.');
    };

    const siteFiles = async () => {
        if (!page) return;
        const file = await robots(finalUrl.origin);
        if (file.state === 'missing') add('no-robots', 'seo', 'low', 'No robots.txt file', file.detail, 'The file is optional. It is a convenient place to list your sitemap.', 'Consider adding a simple robots.txt that names the sitemap.', 'recommendation');
        else if (file.state === 'inaccessible') skip('seo', 'robots.txt', `${file.detail} Whether the file exists is unknown.`);
        const listed = file.body.match(/^[ \t]*sitemap:[ \t]*(\S{1,500})/im)?.[1];
        const where = listed ? 'the sitemap address in robots.txt' : '/sitemap.xml';
        try {
            const res = await follow(new URL(listed ?? '/sitemap.xml', finalUrl.origin), { signal, maxBytes: 200_000 }, policy);
            if (res.status === 404 || res.status === 410) add('no-sitemap', 'seo', 'low', 'No XML sitemap found', `Requesting ${where} returned status ${res.status}.`, 'A sitemap can help search engines discover your pages.', 'Publish a sitemap and list it in robots.txt.', 'recommendation');
            else if (res.status !== 200) skip('seo', 'Sitemap', `Requesting ${where} returned status ${res.status}, so whether it exists is unknown.`);
            else if (!/<([a-z]+:)?(urlset|sitemapindex)\b/i.test(res.body)) skip('seo', 'Sitemap', `${where} answered, but not with a sitemap this audit can read.`);
        } catch {
            skip('seo', 'Sitemap', 'The sitemap could not be requested.');
        }
        if (finalUrl.protocol === 'https:') {
            try {
                const plain = await request(new URL(`http://${finalUrl.hostname}/`), { method: 'HEAD', signal, timeoutMs: 8000 }, policy);
                if (plain.status === 200) add('http-open', 'health', 'medium', 'The HTTP address does not redirect to HTTPS', 'http:// answered with status 200.', 'Some visitors stay on an unencrypted page.', 'Redirect all HTTP requests to HTTPS.');
            } catch {
                skip('health', 'HTTP to HTTPS redirect', 'The plain HTTP address did not answer.');
            }
        }
    };

    const speed = async () => {
        const result = await deps.pageSpeed(clean(finalUrl), signal);
        if (!result.ok) {
            report.partial = true;
            for (const [category, check] of [['performance', 'Speed scores and metrics'], ['accessibility', 'Lighthouse accessibility tests, including contrast'], ['mobile', 'Tap target size']] as const) skip(category, check, result.reason);
            return false;
        }
        const lh = readLighthouse(result.lhr);
        if (lh.notChecked.some((n) => n.category === 'performance')) report.partial = true;
        report.scores = lh.scores;
        report.metrics = lh.metrics;
        findings.push(...lh.findings);
        notChecked.push(...lh.notChecked);
        return true;
    };

    const [measured] = await Promise.all([speed(), linkCheck(), siteFiles()]);
    // Google loaded a page we could not: the site is up and is probably blocking or limiting our checker.
    if (measured && fetchFailure && fetchFailure !== 'dns') {
        findings.splice(findings.findIndex((f) => f.id === 'unreachable'), 1);
        skip('health', 'Page content', `${FETCH_MESSAGES[fetchFailure]} Google’s test could load it, so our checker is probably being blocked.`);
    }
    browserOnly();
    if (!page || !facts) report.partial = true;
    const rank = { high: 0, medium: 1, low: 2 };
    findings.sort((a, b) => rank[a.severity] - rank[b.severity]);
    return report;
}
