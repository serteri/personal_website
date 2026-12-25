import Link from 'next/link';
import { track } from '@/lib/analytics';
import { CATEGORY_LABELS, type AuditReport, type Category, type Finding, type Severity } from '@/lib/audit/types';
import LeadForm from './LeadForm';

const SEVERITY: Record<Severity, { label: string; badge: string }> = {
    high: { label: 'Fix first', badge: 'bg-red-100 text-red-800' },
    medium: { label: 'Worth fixing', badge: 'bg-amber-100 text-amber-900' },
    low: { label: 'Minor', badge: 'bg-slate-100 text-slate-700' },
};

function services(findings: Finding[]) {
    const has = (...c: Category[]) => findings.some((f) => c.includes(f.category) && f.severity !== 'low');
    return [
        has('performance', 'seo', 'mobile', 'accessibility', 'health') && { href: '/what-we-do', title: 'Web design and development', text: 'We can fix the technical issues above or rebuild the site if that costs less.' },
        has('conversion') && { href: '/ai-receptionist', title: 'AI receptionist', text: 'Catch the calls and chat enquiries you miss while you are on the job.' },
    ].filter(Boolean) as { href: string; title: string; text: string }[];
}

export default function AuditResults({ id, report }: { id: string; report: AuditReport }) {
    const count = (s: Severity) => report.findings.filter((f) => f.severity === s).length;
    const card = 'rounded-2xl border border-slate-200 bg-white p-5 sm:p-6';
    const h2 = 'text-xl font-semibold tracking-tight text-navy';

    return (
        <div className="mt-8 space-y-6">
            <section className={card}>
                <h2 className={h2}>Your results</h2>
                <p className="mt-1 break-all text-sm text-slate-600">
                    {report.url} · checked {new Date(report.auditedAt).toLocaleDateString('en-AU', { day: 'numeric', month: 'long', year: 'numeric' })}
                </p>
                <p className="mt-3 text-slate-700">
                    {report.findings.length === 0
                        ? 'The checks that ran found no problems.'
                        : `${count('high')} to fix first, ${count('medium')} worth fixing and ${count('low')} minor.`}
                </p>
                {report.partial && <p className="mt-2 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">This is a partial result. See “What we could not check” below.</p>}
                {report.aiSummary && (
                    <p className="mt-3 rounded-lg bg-blue-50 p-3 text-sm text-slate-800">
                        <strong>AI-written summary:</strong> {report.aiSummary}
                    </p>
                )}
                {report.scores.length > 0 && (
                    <>
                        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                            {report.scores.map((s) => (
                                <li key={s.id} className="rounded-xl border border-slate-200 p-3 text-center">
                                    <span className="block text-3xl font-semibold text-navy">{s.score}</span>
                                    <span className="text-sm text-slate-600">{s.label}</span>
                                </li>
                            ))}
                        </ul>
                        <p className="mt-2 text-xs text-slate-600">
                            Google Lighthouse scores out of 100 from one simulated mobile test. They are not Google rankings or Core Web Vitals measured from real visitors, and they vary between runs.
                        </p>
                    </>
                )}
                {report.metrics.length > 0 && (
                    <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-sm sm:grid-cols-3">
                        {report.metrics.map((m) => (
                            <div key={m.label}>
                                <dt className="text-slate-600">{m.label}</dt>
                                <dd className="font-semibold text-navy">{m.value}</dd>
                            </div>
                        ))}
                    </dl>
                )}
            </section>

            {report.findings.length > 0 && (
                <section className={card}>
                    <h2 className={h2}>What to fix</h2>
                    <ul className="mt-2 divide-y divide-slate-100">
                        {report.findings.map((f) => (
                            <li key={f.id} className="py-4">
                                <p className="flex flex-wrap items-center gap-2 text-xs">
                                    <span className={`rounded-full px-2 py-0.5 font-semibold ${SEVERITY[f.severity].badge}`}>{SEVERITY[f.severity].label}</span>
                                    <span className="text-slate-600">
                                        {CATEGORY_LABELS[f.category]} · {f.kind === 'confirmed' ? 'Found on your site' : 'Recommendation'}
                                    </span>
                                </p>
                                <h3 className="mt-2 font-semibold text-navy">{f.title}</h3>
                                <p className="mt-1 break-words text-sm text-slate-700">
                                    <strong>Evidence:</strong> {f.evidence}
                                </p>
                                <p className="mt-1 text-sm text-slate-700">
                                    <strong>Why it matters:</strong> {f.why}
                                </p>
                                <p className="mt-1 text-sm text-slate-700">
                                    <strong>Fix:</strong> {f.fix}
                                </p>
                            </li>
                        ))}
                    </ul>
                </section>
            )}

            <section className={card}>
                <h2 className={h2}>What we could not check</h2>
                <ul className="mt-3 space-y-2 text-sm text-slate-700">
                    {report.notChecked.map((n) => (
                        <li key={`${n.category}-${n.check}`}>
                            <strong>{n.check}</strong> ({CATEGORY_LABELS[n.category]}): not checked. {n.reason}
                        </li>
                    ))}
                </ul>
                <p className="mt-3 text-sm text-slate-600">
                    Checked {report.pagesChecked} page and {report.linksChecked} internal link{report.linksChecked === 1 ? '' : 's'}.
                </p>
            </section>

            <section className={card}>
                <h2 className={h2}>Want help with it?</h2>
                {services(report.findings).map((s) => (
                    <p key={s.href} className="mt-3 text-sm text-slate-700">
                        <Link href={s.href} className="font-semibold text-blue-700 underline">
                            {s.title}
                        </Link>
                        : {s.text}
                    </p>
                ))}
                <Link
                    href="/booking"
                    onClick={() => track('audit_consultation_clicked')}
                    className="mt-4 inline-flex min-h-[48px] items-center rounded-lg bg-blue-600 px-6 font-semibold text-white hover:bg-blue-700"
                >
                    Book a Free Consultation
                </Link>
            </section>

            <LeadForm id={id} />
        </div>
    );
}
