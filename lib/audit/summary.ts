// How a report is summarised on screen. A category is only "clear" when something in it was actually checked.
import type { AuditReport, Category, Finding, Severity } from './types.ts';

export const CATEGORIES: Category[] = ['performance', 'seo', 'mobile', 'accessibility', 'conversion', 'health'];

export type CategoryStatus = { state: 'issues' | 'suggestions' | 'clear' | 'partly' | 'not_checked'; count: number };

const confirmed = (f: Finding) => f.kind !== 'recommendation';

export function categoryStatus(report: AuditReport, category: Category): CategoryStatus {
    const found = report.findings.filter((f) => f.category === category);
    if (found.some(confirmed)) return { state: 'issues', count: found.filter(confirmed).length };
    if (found.length) return { state: 'suggestions', count: found.length };
    const skipped = report.notChecked.filter((n) => n.category === category);
    const score = (id: string) => report.scores.find((s) => s.id === id)?.score;
    // Performance comes only from PageSpeed; the rest need the page itself (accessibility can also come from PageSpeed).
    const nothing =
        (category === 'performance' && score('performance') === undefined && report.metrics.length === 0) ||
        (category !== 'performance' && report.pagesChecked === 0 && !(category === 'accessibility' && score('accessibility') !== undefined)) ||
        skipped.some((n) => n.check === 'Contact and enquiry options');
    if (nothing) return { state: 'not_checked', count: 0 };
    // Performance is only clear with a good score: a middling one means something is slow, even if nothing crossed a limit.
    const unproven = category === 'performance' && !((score('performance') ?? 0) >= 90);
    return { state: skipped.length || unproven ? 'partly' : 'clear', count: 0 };
}

export const countBy = (report: AuditReport, severity: Severity) => report.findings.filter((f) => confirmed(f) && f.severity === severity).length;
export const countSuggestions = (report: AuditReport) => report.findings.filter((f) => !confirmed(f)).length;

const RANK: Record<Severity, number> = { high: 0, medium: 1, low: 2 };
// Observed problems come before advice, whatever its weight.
export const priorities = (report: AuditReport) =>
    report.findings
        .filter((f) => f.severity !== 'low')
        .sort((a, b) => Number(!confirmed(a)) - Number(!confirmed(b)) || RANK[a.severity] - RANK[b.severity])
        .slice(0, 3);

export function headline(report: AuditReport): string {
    const high = countBy(report, 'high');
    const medium = countBy(report, 'medium');
    const suggestions = countSuggestions(report);
    if (report.findings.some((f) => f.id === 'unreachable')) return 'We could not reach this website.';
    if (high) return `${high} ${high === 1 ? 'issue needs' : 'issues need'} attention first.`;
    if (report.pagesChecked === 0 && !medium) return 'We could not check this page.';
    // With checks missing, "no urgent problems" only holds for what did run.
    const incomplete = report.partial || report.notChecked.length > 0;
    const scope = incomplete ? ' in the completed checks' : '';
    if (medium) return `No urgent issues found${scope}. ${medium} ${medium === 1 ? 'item is' : 'items are'} worth fixing.`;
    if (countBy(report, 'low')) return `Only minor issues were found${scope}.`;
    if (suggestions) return `No confirmed problems found${scope}. ${suggestions} ${suggestions === 1 ? 'suggestion' : 'suggestions'} to consider.`;
    return 'The completed checks found no problems.';
}

// Lighthouse's own score bands.
export const band = (score: number) => (score >= 90 ? 'Good' : score >= 50 ? 'Needs work' : 'Poor');
