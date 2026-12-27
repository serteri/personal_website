// How a report is summarised on screen. A category is only "clear" when something in it was actually checked.
import type { AuditReport, Category, Severity } from './types.ts';

export const CATEGORIES: Category[] = ['performance', 'seo', 'mobile', 'accessibility', 'conversion', 'health'];

export type CategoryStatus = { state: 'issues' | 'clear' | 'partly' | 'not_checked'; count: number };

export function categoryStatus(report: AuditReport, category: Category): CategoryStatus {
    const count = report.findings.filter((f) => f.category === category).length;
    if (count) return { state: 'issues', count };
    const skipped = report.notChecked.filter((n) => n.category === category);
    const measured = report.scores.length > 0 || report.metrics.length > 0;
    // Performance comes only from PageSpeed; the rest need the page itself (accessibility can also come from PageSpeed).
    const nothing =
        (category === 'performance' && !measured) ||
        (category !== 'performance' && report.pagesChecked === 0 && !(category === 'accessibility' && measured)) ||
        skipped.some((n) => n.check === 'Contact and enquiry options');
    if (nothing) return { state: 'not_checked', count };
    return { state: skipped.length ? 'partly' : 'clear', count };
}

export const countBy = (report: AuditReport, severity: Severity) => report.findings.filter((f) => f.severity === severity).length;

export const priorities = (report: AuditReport) => report.findings.filter((f) => f.severity !== 'low').slice(0, 3);

export function headline(report: AuditReport): string {
    const high = countBy(report, 'high');
    const medium = countBy(report, 'medium');
    if (report.findings.some((f) => f.id === 'unreachable')) return 'We could not reach this website.';
    if (report.pagesChecked === 0 && !report.findings.length) return 'We could not check this page.';
    if (high) return `${high} ${high === 1 ? 'issue needs' : 'issues need'} attention first.`;
    // With checks missing, "no urgent problems" only holds for what did run.
    const incomplete = report.partial || report.notChecked.length > 0;
    const scope = incomplete ? ' in the completed checks' : '';
    if (medium) return `No urgent issues found${scope}. ${medium} ${medium === 1 ? 'item is' : 'items are'} worth fixing.`;
    if (report.findings.length) return `Only minor issues were found${scope}.`;
    return 'The completed checks found no problems.';
}

// Lighthouse's own score bands.
export const band = (score: number) => (score >= 90 ? 'Good' : score >= 50 ? 'Needs work' : 'Poor');
