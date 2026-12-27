import Link from 'next/link';
import { ChevronDown } from 'lucide-react';
import { track } from '@/lib/analytics';
import { CATEGORIES, categoryStatus, countBy, countSuggestions, headline, priorities, type CategoryStatus } from '@/lib/audit/summary';
import { CATEGORY_LABELS, type AuditReport, type Finding, type NotChecked, type Severity } from '@/lib/audit/types';
import { CATEGORY_ICONS } from './categoryIcons';
import LeadForm from './LeadForm';
import ScoreRing from './ScoreRing';

const SEVERITY: Record<Severity, { label: string; badge: string; edge: string }> = {
    high: { label: 'Fix first', badge: 'bg-red-100 text-red-800', edge: 'border-l-red-600' },
    medium: { label: 'Worth fixing', badge: 'bg-amber-100 text-amber-900', edge: 'border-l-amber-500' },
    low: { label: 'Minor', badge: 'bg-slate-100 text-slate-700', edge: 'border-l-slate-400' },
};

const STATUS: Record<CategoryStatus['state'], { tone: string; text: (n: number) => string }> = {
    issues: { tone: 'text-amber-900', text: (n) => `${n} to review` },
    suggestions: { tone: 'text-slate-700', text: (n) => `${n} ${n === 1 ? 'suggestion' : 'suggestions'}` },
    clear: { tone: 'text-green-800', text: () => 'No issues found' },
    partly: { tone: 'text-slate-600', text: () => 'Partly checked' },
    not_checked: { tone: 'text-slate-600', text: () => 'Not checked' },
};

const SUGGESTION = { label: 'Suggestion', badge: 'bg-blue-100 text-blue-900', edge: 'border-l-blue-500' };
const style = (f: Finding) => (f.kind === 'recommendation' ? SUGGESTION : SEVERITY[f.severity]);

const card = 'rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7';
const h2 = 'text-xl font-bold tracking-tight text-navy sm:text-2xl';
const focus = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600';

function ConsultationCta() {
    return (
        <section className="flex flex-col gap-4 rounded-2xl bg-navy p-6 text-white sm:flex-row sm:items-center sm:justify-between sm:p-8">
            <div>
                <h2 className="text-xl font-bold tracking-tight sm:text-2xl">Want these fixed?</h2>
                <p className="mt-1 text-slate-300">A free 20-minute call to go through your results and what to do first.</p>
            </div>
            <Link
                href="/booking"
                onClick={() => track('audit_consultation_clicked')}
                className="inline-flex min-h-[52px] shrink-0 items-center justify-center rounded-xl bg-blue-600 px-6 font-bold text-white hover:bg-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-300"
            >
                Book a Free Consultation
            </Link>
        </section>
    );
}

function FindingRow({ f, open }: { f: Finding; open: boolean }) {
    const blocks = [['What we found', f.evidence], ['Why it may matter', f.why], ['Recommended action', f.fix]];
    return (
        <details open={open} className={`group rounded-xl border border-l-4 border-slate-200 bg-white ${style(f).edge}`}>
            <summary className={`flex min-h-[56px] cursor-pointer list-none items-center gap-3 p-4 [&::-webkit-details-marker]:hidden ${focus}`}>
                <span className="flex-1">
                    <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${style(f).badge}`}>{style(f).label}</span>
                    <span className="mt-1 block font-semibold text-navy">{f.title}</span>
                </span>
                <ChevronDown aria-hidden="true" className="h-5 w-5 shrink-0 text-slate-500 transition-transform group-open:rotate-180" />
            </summary>
            <div className="border-t border-slate-100 p-4">
                <dl className="grid gap-4 md:grid-cols-3">
                    {blocks.map(([term, text]) => (
                        <div key={term} className="min-w-0">
                            <dt className="text-xs font-semibold text-slate-600">{term}</dt>
                            <dd className="mt-1 break-words text-sm leading-relaxed text-slate-800">{text}</dd>
                        </div>
                    ))}
                </dl>
                <p className="mt-3 text-xs text-slate-600">{f.kind === 'confirmed' ? 'Confirmed: observed by this check.' : 'Recommendation: advice based on what we saw, not a confirmed fault.'}</p>
            </div>
        </details>
    );
}

// Checks that share a reason are listed together, so one missing service is not repeated line after line.
function byReason(items: NotChecked[]) {
    const groups = new Map<string, string[]>();
    for (const n of items) groups.set(n.reason, [...(groups.get(n.reason) ?? []), n.check]);
    return [...groups];
}

function services(findings: Finding[]) {
    const has = (conversion: boolean) => findings.some((f) => (f.category === 'conversion') === conversion && f.severity !== 'low');
    return [
        has(false) && { href: '/what-we-do', title: 'Web design and development', text: 'Fix the technical issues, or rebuild the site if that costs less.' },
        has(true) && { href: '/ai-receptionist', title: 'AI receptionist', text: 'Catch the calls and chat enquiries you miss while you are on the job.' },
    ].filter(Boolean) as { href: string; title: string; text: string }[];
}

export default function AuditResults({ id, report, onRetry }: { id: string; report: AuditReport; onRetry: () => void }) {
    const unreachable = report.findings.find((f) => f.id === 'unreachable');
    const top = priorities(report);
    const help = services(report.findings);

    return (
        <div className="space-y-6">
            <section className={card}>
                <h2 className="text-sm font-semibold text-blue-700">Your results</h2>
                <p className="mt-1 text-2xl font-bold tracking-tight text-navy sm:text-3xl">{headline(report)}</p>
                <p className="mt-2 break-all text-sm text-slate-600">
                    {report.url} · checked {new Date(report.auditedAt).toLocaleString('en-AU', { day: 'numeric', month: 'long', year: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' })}
                </p>
                <p className="mt-1 text-xs text-slate-600">
                    An automated check of this one page, some of its internal links and files, and one simulated mobile test. A complete result is reused for up to 24 hours, so check the time above. It is not a security
                    test, an accessibility compliance review or a measure of search ranking.
                </p>
                <ul className="mt-4 flex flex-wrap gap-2">
                    {(['high', 'medium', 'low'] as const).map((s) => (
                        <li key={s} className={`rounded-full px-3 py-1 text-sm font-semibold ${SEVERITY[s].badge}`}>
                            {countBy(report, s)} {SEVERITY[s].label.toLowerCase()}
                        </li>
                    ))}
                    <li className={`rounded-full px-3 py-1 text-sm font-semibold ${SUGGESTION.badge}`}>
                        {countSuggestions(report)} {countSuggestions(report) === 1 ? 'suggestion' : 'suggestions'}
                    </li>
                </ul>
                {unreachable ? (
                    <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
                        <p>{unreachable.evidence} Check the address for typos, or try again later.</p>
                        <button type="button" onClick={onRetry} className={`mt-2 min-h-[44px] rounded-lg border border-red-300 bg-white px-4 font-semibold ${focus}`}>
                            Check the address and try again
                        </button>
                    </div>
                ) : (
                    report.partial && <p className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">This is a partial result, so it is not a complete picture. See “What we could not check” below.</p>
                )}
                {report.aiSummary && (
                    <p className="mt-4 rounded-lg bg-blue-50 p-3 text-sm text-slate-800">
                        <strong>AI-written summary:</strong> {report.aiSummary}
                    </p>
                )}

                <div className="mt-6 border-t border-slate-100 pt-6">
                    {report.scores.length > 0 ? (
                        <>
                            <ul className="grid grid-cols-2 gap-y-6 sm:grid-cols-4">
                                {report.scores.map((s) => (
                                    <ScoreRing key={s.id} label={s.label} score={s.score} />
                                ))}
                            </ul>
                            <p className="mt-4 text-xs text-slate-600">
                                Google Lighthouse scores from one simulated mobile test. They are not Google rankings or Core Web Vitals measured from real visitors, and they vary between runs.
                            </p>
                        </>
                    ) : (
                        <p className="rounded-xl border border-dashed border-slate-300 p-4 text-sm text-slate-600">No speed or Lighthouse scores for this audit: that test did not run.</p>
                    )}
                    {report.metrics.length > 0 && (
                        <details className="mt-4">
                            <summary className={`inline-flex min-h-[44px] cursor-pointer items-center text-sm font-semibold text-blue-700 ${focus}`}>Technical measurements (lab data)</summary>
                            <dl className="mt-2 grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
                                {report.metrics.map((m) => (
                                    <div key={m.label} className="rounded-lg bg-slate-50 p-3">
                                        <dt className="text-slate-600">{m.label}</dt>
                                        <dd className="text-lg font-bold text-navy">{m.value}</dd>
                                    </div>
                                ))}
                            </dl>
                        </details>
                    )}
                </div>
            </section>

            <ul aria-label="Results by category" className="grid grid-cols-2 gap-3 md:grid-cols-3">
                {CATEGORIES.map((c) => {
                    const Icon = CATEGORY_ICONS[c];
                    const status = categoryStatus(report, c);
                    const body = (
                        <>
                            <Icon aria-hidden="true" className="h-6 w-6 text-blue-600" />
                            <span className="mt-2 block text-sm font-semibold text-navy">{CATEGORY_LABELS[c]}</span>
                            <span className={`block text-sm ${STATUS[status.state].tone}`}>{STATUS[status.state].text(status.count)}</span>
                        </>
                    );
                    const box = 'block h-full rounded-xl border border-slate-200 bg-white p-4';
                    return (
                        <li key={c}>
                            {status.count ? <a href={`#audit-${c}`} className={`${box} hover:border-blue-600 ${focus}`}>{body}</a> : <div className={box}>{body}</div>}
                        </li>
                    );
                })}
            </ul>

            {top.length > 0 && (
                <section className={card}>
                    <h2 className={h2}>Start with these</h2>
                    <ol className="mt-4 space-y-4">
                        {top.map((f, i) => (
                            <li key={f.id} className="flex gap-4">
                                <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-navy font-bold text-white">{i + 1}</span>
                                <div>
                                    <p className="font-semibold text-navy">{f.title}</p>
                                    <p className="text-sm leading-relaxed text-slate-700">{f.fix}</p>
                                </div>
                            </li>
                        ))}
                    </ol>
                </section>
            )}

            <ConsultationCta />

            {CATEGORIES.map((c) => {
                const found = report.findings.filter((f) => f.category === c);
                if (!found.length) return null;
                const Icon = CATEGORY_ICONS[c];
                return (
                    <section key={c} id={`audit-${c}`} className="scroll-mt-24">
                        <h2 className={`${h2} flex items-center gap-2`}>
                            <Icon aria-hidden="true" className="h-6 w-6 text-blue-600" />
                            {CATEGORY_LABELS[c]}
                        </h2>
                        <div className="mt-3 space-y-3">
                            {found.map((f) => (
                                <FindingRow key={f.id} f={f} open={f.id === top[0]?.id} />
                            ))}
                        </div>
                    </section>
                );
            })}

            {report.notChecked.length > 0 && (
                <section className="rounded-2xl border border-dashed border-slate-300 bg-slate-100 p-5 sm:p-7">
                    <h2 className={h2}>Inconclusive or not checked</h2>
                    <p className="mt-1 text-sm text-slate-600">These are unknown, not passed.</p>
                    <ul className="mt-4 space-y-3 text-sm text-slate-700">
                        {byReason(report.notChecked).map(([reason, checks]) => (
                            <li key={reason}>
                                <strong className="text-navy">{checks.join(', ')}</strong>
                                <span className="block">{reason}</span>
                            </li>
                        ))}
                    </ul>
                </section>
            )}

            <p className="text-sm text-slate-600">
                Checked {report.pagesChecked} page and {report.linksChecked} internal link{report.linksChecked === 1 ? '' : 's'}.
            </p>

            {help.length > 0 && (
                <ul className="grid gap-3 sm:grid-cols-2">
                    {help.map((s) => (
                        <li key={s.href} className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-700">
                            <Link href={s.href} className="font-semibold text-blue-700 underline">{s.title}</Link>
                            <p className="mt-1">{s.text}</p>
                        </li>
                    ))}
                </ul>
            )}

            <LeadForm id={id} />
        </div>
    );
}
