// Facts read from the server's HTML in one pass. The page is supplied by strangers, so nothing here may take more
// than linear time: no regular expression is run across the whole document looking for a closing tag.
type Attrs = Record<string, string>;

const MAX_TAG = 8192;
const MAX_ITEMS = 2000;
const MAX_TEXT = 200_000;

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", '#39': "'", nbsp: ' ' };
const decode = (s: string) => s.replace(/&(amp|lt|gt|quot|apos|nbsp|#39);/g, (_, e) => ENTITIES[e]);
const tidy = (s: string) => decode(s).replace(/\s+/g, ' ').trim();

function attributes(source: string): Attrs {
    const attrs: Attrs = {};
    for (const m of source.matchAll(/([^\s"'=<>/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g)) {
        const name = m[1].toLowerCase();
        if (!(name in attrs)) attrs[name] = decode(m[2] ?? m[3] ?? m[4] ?? '');
    }
    return attrs;
}

/** Index of the '>' that ends the tag opened at `from`, or of the next '<' if the tag is never closed. */
function tagEnd(html: string, from: number): number {
    let quote = '';
    let last = '';
    for (let i = from; i < html.length; i++) {
        const c = html[i];
        if (quote) {
            if (c === quote) quote = '';
        } else if ((c === '"' || c === "'") && last === '=') quote = c;
        else if (c === '>' || c === '<') return i;
        if (c !== ' ' && c !== '\n' && c !== '\t' && c !== '\r') last = c;
    }
    return html.length;
}

function scan(html: string, on: { open(name: string, attrs: Attrs, content: string): void; close(name: string): void; text(text: string): void }) {
    let i = 0;
    while (i < html.length) {
        const lt = html.indexOf('<', i);
        if (lt < 0) return on.text(html.slice(i));
        if (lt > i) on.text(html.slice(i, lt));
        if (html.startsWith('<!--', lt)) {
            const end = html.indexOf('-->', lt + 4);
            i = end < 0 ? html.length : end + 3;
            continue;
        }
        const next = html[lt + 1] ?? '';
        if (!/[a-zA-Z/!?]/.test(next)) {
            on.text('<');
            i = lt + 1;
            continue;
        }
        const end = tagEnd(html, lt + 1);
        const raw = html.slice(lt + 1, Math.min(end, lt + MAX_TAG));
        i = html[end] === '>' ? end + 1 : end;
        const m = raw.match(/^(\/?)([a-zA-Z][a-zA-Z0-9:-]{0,30})/);
        if (!m) continue;
        const name = m[2].toLowerCase();
        if (m[1]) {
            on.close(name);
            continue;
        }
        let content = '';
        // The content of these is not markup a visitor sees, so it is skipped to the closing tag in one search.
        if (/^(script|style|noscript|template|svg|title|textarea)$/.test(name) && !raw.endsWith('/')) {
            const closing = new RegExp(`</${name}`, 'gi');
            closing.lastIndex = i;
            const found = closing.exec(html);
            const stop = found ? found.index : html.length;
            content = html.slice(i, stop);
            i = found ? stop : html.length;
        }
        on.open(name, attributes(raw.slice(m[0].length)), content);
    }
}

export function readHtml(html: string) {
    const metas: Attrs[] = [];
    const links: { href: string; text: string }[] = [];
    const h1: string[] = [];
    const fields: { attrs: Attrs; wrapped: boolean }[] = [];
    const labelFor = new Set<string>();
    const resources: string[] = [];
    const headingLevels: number[] = [];
    let title: string | null = null;
    let lang: string | null = null;
    let canonical = '';
    let jsonLdBlocks = 0;
    let jsonLdInvalid = 0;
    let images = 0;
    let imagesWithoutAlt = 0;
    let forms = 0;
    let scripts = 0;
    let hasMain = false;
    let inLabel = false;
    let body: string[] = [];
    let bodyLength = 0;
    let link: { href: string; label: string; parts: string[] } | null = null;
    let heading: string[] | null = null;

    const push = <T>(list: T[], item: T) => {
        if (list.length < MAX_ITEMS) list.push(item);
    };
    const endLink = () => {
        if (link) push(links, { href: link.href, text: tidy(link.parts.join(' ')) || link.label });
        link = null;
    };
    const endHeading = () => {
        if (heading) push(h1, tidy(heading.join(' ')));
        heading = null;
    };

    scan(html, {
        open(name, a, content) {
            if (name === 'html') lang = a.lang ?? null;
            else if (name === 'body') [body, bodyLength] = [[], 0];
            else if (name === 'title') title ??= tidy(content.slice(0, 1000));
            else if (name === 'meta') push(metas, a);
            else if (name === 'main') hasMain = true;
            else if (name === 'form') forms++;
            else if (name === 'label') {
                inLabel = true;
                if (a.for) labelFor.add(a.for);
            } else if (name === 'input' || name === 'select' || name === 'textarea') push(fields, { attrs: a, wrapped: inLabel });
            else if (name === 'img') {
                images++;
                if (!('alt' in a)) imagesWithoutAlt++;
                if (a.src) push(resources, a.src);
            } else if (name === 'script') {
                if (a.src) {
                    scripts++;
                    push(resources, a.src);
                } else if (a.type?.toLowerCase() === 'application/ld+json') {
                    jsonLdBlocks++;
                    try {
                        JSON.parse(content);
                    } catch {
                        jsonLdInvalid++;
                    }
                }
            } else if (name === 'link') {
                if (a.rel?.toLowerCase() === 'stylesheet' && a.href) push(resources, a.href);
                if (a.rel?.toLowerCase() === 'canonical') canonical ||= a.href ?? '';
            } else if (name === 'a') {
                endLink();
                link = { href: a.href ?? '', label: a['aria-label'] ?? '', parts: [] };
            } else if (/^h[1-6]$/.test(name)) {
                push(headingLevels, Number(name[1]));
                if (name === 'h1') {
                    endHeading();
                    heading = [];
                }
            }
        },
        close(name) {
            if (name === 'a') endLink();
            else if (name === 'h1') endHeading();
            else if (name === 'label') inLabel = false;
        },
        text(t) {
            if (link && link.parts.length < 50) link.parts.push(t.slice(0, 200));
            if (heading && heading.length < 50) heading.push(t.slice(0, 200));
            if (bodyLength < MAX_TEXT) {
                body.push(t.slice(0, MAX_TEXT - bodyLength));
                bodyLength += t.length;
            }
        },
    });
    endLink();
    endHeading();

    // Controls that are hidden (such as a file input opened by a button) are not something a visitor has to read.
    const hidden = (a: Attrs) => 'hidden' in a || a['aria-hidden'] === 'true' || (a.class ?? '').split(/\s+/).includes('hidden') || /display\s*:\s*none/i.test(a.style ?? '');
    const unlabelled = fields.filter(
        ({ attrs: a, wrapped }) =>
            !/^(hidden|submit|button|reset|image)$/i.test(a.type ?? '') && !hidden(a) && !a['aria-label'] && !a['aria-labelledby'] && !a.title && !labelFor.has(a.id ?? '\0') && !wrapped
    );
    const meta = (key: 'name' | 'property', value: string) => metas.find((m) => m[key]?.toLowerCase() === value);
    const text = tidy(body.join(' '));

    return {
        title: (title as string | null) ?? '',
        description: (meta('name', 'description')?.content ?? '').trim(),
        robots: metas.filter((m) => ['robots', 'googlebot'].includes(m.name?.toLowerCase())).map((m) => (m.content ?? '').slice(0, 200).toLowerCase()).join(','),
        canonical,
        h1,
        hrefs: links.map((l) => l.href).filter(Boolean),
        lang: lang as string | null,
        viewport: meta('name', 'viewport')?.content ?? null,
        openGraph: ['og:title', 'og:description', 'og:image'].filter((p) => !meta('property', p)),
        jsonLdBlocks,
        jsonLdInvalid,
        headingLevels,
        images,
        imagesWithoutAlt,
        unlabelledFields: unlabelled.length,
        forms,
        hasMain,
        links,
        phoneText: /(?:\+61[\s-]?[23478]|\(0[2378]\)|\b0[23478]|\b1[38]00)(?:[\s-]?\d){6,9}\b/.test(text),
        textLength: text.length,
        scripts,
        resources: resources.filter((r) => !r.startsWith('data:')),
    };
}

export type PageFacts = ReturnType<typeof readHtml>;
