// Facts read from the server's HTML. Title, description, canonical, robots, H1 and links come from the SEO monitor.
import { parseHtml } from '../../scripts/seo-monitor/monitor.mjs';

const attr = (tag: string, name: string): string | null => {
    const m = tag.match(new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s"'>]+))`, 'i'));
    if (m) return m[1] ?? m[2] ?? m[3] ?? '';
    return new RegExp(`\\s${name}(?=[\\s/>])`, 'i').test(tag) ? '' : null;
};
const tags = (html: string, name: string) => [...html.matchAll(new RegExp(`<${name}\\b[^>]*>`, 'gi'))].map((m) => m[0]);
const strip = (s: string) => s.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();

export function readHtml(raw: string) {
    const noComments = raw.replace(/<!--[\s\S]*?-->/g, '');
    const jsonLd = [...noComments.matchAll(/<script\b[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)].map((m) => {
        try {
            JSON.parse(m[1]);
            return true;
        } catch {
            return false;
        }
    });
    const html = noComments.replace(/<(script|style|noscript|template|svg)\b[\s\S]*?<\/\1>/gi, ' ');
    const metas = tags(html, 'meta');
    const meta = (key: 'name' | 'property', value: string) => metas.find((t) => attr(t, key)?.toLowerCase() === value);

    const labelFor = new Set(tags(html, 'label').map((t) => attr(t, 'for')).filter(Boolean));
    const wrapped = new Set([...html.matchAll(/<label\b[^>]*>([\s\S]*?)<\/label>/gi)].flatMap((m) => m[1].match(/<(input|select|textarea)\b[^>]*>/gi) ?? []));
    // Controls that are hidden (such as a file input opened by a button) are not something a visitor has to read.
    const hidden = (t: string) =>
        attr(t, 'hidden') !== null || attr(t, 'aria-hidden') === 'true' || /(^|\s)hidden(\s|$)/.test(attr(t, 'class') ?? '') || /display\s*:\s*none/i.test(attr(t, 'style') ?? '');
    const fields = [...tags(html, 'input'), ...tags(html, 'select'), ...tags(html, 'textarea')].filter(
        (t) => !/^(hidden|submit|button|reset|image)$/i.test(attr(t, 'type') ?? '') && !hidden(t)
    );
    const unlabelled = fields.filter(
        (t) => !attr(t, 'aria-label') && !attr(t, 'aria-labelledby') && !attr(t, 'title') && !labelFor.has(attr(t, 'id') ?? '\0') && !wrapped.has(t)
    );
    const images = tags(html, 'img');
    const links = [...html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)].map((m) => ({
        href: attr(`<a${m[1]}>`, 'href') ?? '',
        text: strip(m[2]) || attr(`<a${m[1]}>`, 'aria-label') || '',
    }));
    const body = strip(html.match(/<body\b[^>]*>([\s\S]*)<\/body>/i)?.[1] ?? html);

    return {
        ...parseHtml(raw),
        lang: attr(html.match(/<html\b[^>]*>/i)?.[0] ?? '', 'lang'),
        viewport: attr(meta('name', 'viewport') ?? '', 'content'),
        openGraph: ['og:title', 'og:description', 'og:image'].filter((p) => !meta('property', p)),
        jsonLdBlocks: jsonLd.length,
        jsonLdInvalid: jsonLd.filter((ok) => !ok).length,
        headingLevels: [...html.matchAll(/<h([1-6])\b/gi)].map((m) => Number(m[1])),
        images: images.length,
        imagesWithoutAlt: images.filter((t) => attr(t, 'alt') === null).length,
        unlabelledFields: unlabelled.length,
        forms: tags(html, 'form').length,
        hasMain: /<main\b/i.test(html),
        links,
        phoneText: /(?:\+61[\s-]?[23478]|\(0[2378]\)|\b0[23478]|\b1[38]00)(?:[\s-]?\d){6,9}\b/.test(body),
        textLength: body.length,
        scripts: tags(noComments, 'script').filter((t) => attr(t, 'src')).length,
        resources: [
            ...images.map((t) => attr(t, 'src')),
            ...tags(noComments, 'script').map((t) => attr(t, 'src')),
            ...tags(noComments, 'link').filter((t) => attr(t, 'rel')?.toLowerCase() === 'stylesheet').map((t) => attr(t, 'href')),
        ].filter((v): v is string => Boolean(v) && !v!.startsWith('data:')),
    };
}

export type PageFacts = ReturnType<typeof readHtml>;
