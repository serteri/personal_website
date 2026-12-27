// Google PageSpeed Insights (mobile). Lab results from one Lighthouse run: not rankings and not field data.
import type { Finding, NotChecked, AuditReport } from './types.ts';

interface LhAudit {
    title?: string;
    score?: number | null;
    displayValue?: string;
    numericValue?: number;
    details?: { items?: { node?: { selector?: string } }[] };
}
export interface Lighthouse {
    runtimeError?: { code?: string };
    categories?: Record<string, { score?: number | null; auditRefs?: { id: string }[] }>;
    audits?: Record<string, LhAudit>;
}

export type PageSpeed = (url: string, signal: AbortSignal) => Promise<{ ok: true; lhr: Lighthouse } | { ok: false; reason: string }>;

export const pageSpeed =
    (apiKey: string | undefined, fetcher: typeof fetch = fetch): PageSpeed =>
    async (url, signal) => {
        if (!apiKey) return { ok: false, reason: 'PageSpeed is not configured.' };
        const endpoint = new URL('https://www.googleapis.com/pagespeedonline/v5/runPagespeed');
        endpoint.searchParams.set('url', url);
        endpoint.searchParams.set('strategy', 'mobile');
        for (const c of ['performance', 'accessibility', 'seo', 'best-practices']) endpoint.searchParams.append('category', c);
        endpoint.searchParams.set('key', apiKey);
        try {
            const res = await fetcher(endpoint, { signal });
            if (res.status === 429) return { ok: false, reason: 'The daily PageSpeed limit was reached. Try again tomorrow.' };
            if (!res.ok) return { ok: false, reason: 'PageSpeed could not analyse this page.' };
            const lhr = ((await res.json()) as { lighthouseResult?: Lighthouse }).lighthouseResult;
            if (!lhr || lhr.runtimeError?.code) return { ok: false, reason: 'PageSpeed could not load this page.' };
            return { ok: true, lhr };
        } catch {
            // The request address holds the key, so the error is deliberately not logged or returned.
            return { ok: false, reason: 'PageSpeed did not answer in time.' };
        }
    };

const METRICS = [
    ['first-contentful-paint', 'First Contentful Paint'],
    ['largest-contentful-paint', 'Largest Contentful Paint'],
    ['cumulative-layout-shift', 'Cumulative Layout Shift'],
    ['total-blocking-time', 'Total Blocking Time'],
    ['speed-index', 'Speed Index'],
] as const;

// [audit id, medium above, high above, why, fix]
const THRESHOLDS = [
    ['largest-contentful-paint', 2500, 4000, 'Visitors wait longer to see the main content, which is frustrating on a phone.', 'Compress and correctly size the main image, load it first and reduce what blocks rendering.'],
    ['cumulative-layout-shift', 0.1, 0.25, 'Content that jumps while loading causes mis-taps.', 'Give images and embeds fixed dimensions and avoid inserting content above what is already shown.'],
    ['total-blocking-time', 200, 600, 'The page looks ready but does not respond to taps.', 'Remove unused scripts and delay third-party tags.'],
] as const;

const OPPORTUNITIES: [RegExp, string, string, string, string][] = [
    [/^(modern-image-formats|uses-optimized-images|uses-responsive-images|offscreen-images|image-delivery-insight)$/, 'images', 'Images can be optimised', 'Oversized images are a common cause of slow mobile pages.', 'Serve correctly sized images in WebP or AVIF and load off-screen images lazily.'],
    [/^(render-blocking-resources|render-blocking-insight)$/, 'render-blocking', 'Render-blocking resources delay the first view', 'Nothing appears until these files have downloaded.', 'Inline critical styles and defer scripts that are not needed for the first screen.'],
];

export function readLighthouse(lhr: Lighthouse): Pick<AuditReport, 'scores' | 'metrics' | 'findings' | 'notChecked'> {
    const audits = lhr.audits ?? {};
    const findings: Finding[] = [];
    const notChecked: NotChecked[] = [];
    const scores = (
        [['performance', 'Performance'], ['accessibility', 'Accessibility'], ['seo', 'SEO'], ['best-practices', 'Best practices']] as const
    ).flatMap(([id, label]) => {
        const score = lhr.categories?.[id]?.score;
        return typeof score === 'number' ? [{ id, label, score: Math.round(score * 100) }] : [];
    });
    const metrics = METRICS.flatMap(([id, label]) => (audits[id]?.displayValue ? [{ label, value: audits[id].displayValue! }] : []));

    for (const [id, medium, high, why, fix] of THRESHOLDS) {
        const a = audits[id];
        if (typeof a?.numericValue !== 'number' || a.numericValue <= medium) continue;
        findings.push({
            id, category: 'performance', severity: a.numericValue > high ? 'high' : 'medium', kind: 'confirmed',
            title: `${METRICS.find((m) => m[0] === id)![1]} is above the recommended limit`,
            evidence: `Measured ${a.displayValue ?? a.numericValue} in a simulated mobile test (lab data).`, why, fix,
        });
    }
    // Missing data is unknown, never a pass.
    const performance = scores.find((s) => s.id === 'performance');
    const missing = THRESHOLDS.filter(([id]) => typeof audits[id]?.numericValue !== 'number').map(([id]) => METRICS.find((m) => m[0] === id)![1]);
    if (!performance) notChecked.push({ category: 'performance', check: 'Overall performance score', reason: 'PageSpeed did not return it.' });
    if (missing.length) notChecked.push({ category: 'performance', check: missing.join(', '), reason: 'PageSpeed did not return these measurements.' });
    if (!scores.some((s) => s.id === 'accessibility')) notChecked.push({ category: 'accessibility', check: 'Lighthouse accessibility tests, including contrast', reason: 'PageSpeed did not return them.' });
    if (performance && performance.score < 50 && !findings.some((f) => f.category === 'performance')) {
        findings.push({
            id: 'performance-score', category: 'performance', severity: 'medium', kind: 'confirmed', title: 'The mobile performance score is low',
            evidence: `Lighthouse scored this page ${performance.score} out of 100 in one simulated mobile test (lab data).`,
            why: 'The page is likely to feel slow on a mid-range phone.', fix: 'Run the test again, then work through the slowest measurements first.',
        });
    }
    for (const [pattern, id, title, why, fix] of OPPORTUNITIES) {
        const hits = Object.entries(audits).filter(([k, a]) => pattern.test(k) && typeof a.score === 'number' && a.score < 0.9);
        if (!hits.length) continue;
        findings.push({
            id, category: 'performance', severity: 'medium', kind: 'recommendation', title,
            evidence: hits.map(([, a]) => `${a.title ?? ''}${a.displayValue ? ` (${a.displayValue})` : ''}`).join('; '), why, fix,
        });
    }
    for (const { id } of lhr.categories?.accessibility?.auditRefs ?? []) {
        const a = audits[id];
        if (a?.score !== 0) continue;
        const items = a.details?.items ?? [];
        const where = items.slice(0, 2).map((i) => i.node?.selector).filter(Boolean).join(', ');
        const tapTarget = id === 'target-size';
        findings.push({
            id: `lh-${id}`, category: tapTarget ? 'mobile' : 'accessibility', severity: id === 'color-contrast' || tapTarget ? 'medium' : 'low', kind: 'confirmed',
            title: a.title ?? id,
            evidence: `Lighthouse found ${items.length || 'at least one'} affected element${items.length === 1 ? '' : 's'}${where ? `, for example ${where.slice(0, 200)}` : ''}.`,
            why: tapTarget ? 'Small or crowded controls are easy to mis-tap on a phone.' : 'People using screen readers, keyboards or with low vision may not be able to use this part of the page.',
            fix: tapTarget ? 'Make buttons and links at least 24 by 24 pixels, with space between them.' : 'Correct the listed elements, then test with a keyboard and a screen reader.',
        });
    }
    if (audits['target-size']?.score === undefined) notChecked.push({ category: 'mobile', check: 'Tap target size', reason: 'PageSpeed did not return this check.' });
    return { scores, metrics, findings, notChecked };
}
