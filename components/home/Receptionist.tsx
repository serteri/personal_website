import Link from 'next/link';
import JobSummaryCard from '@/components/JobSummaryCard';
import { tradeLandings } from '@/lib/tradeLandings';
import { eyebrow, focusOnDark, h2, primaryButton, section, textLink, wrap } from './ui';

export default function Receptionist() {
    return (
        <section id="ai-receptionist" className={`${section} scroll-mt-20 bg-navy text-white`}>
            <div className={`${wrap} grid items-center gap-10 lg:grid-cols-[1.2fr_1fr] lg:gap-16`}>
                <div>
                    <p className={`${eyebrow} text-blue-300`}>AI Receptionist</p>
                    <h2 className={`${h2} mt-2`}>Missed the call? Still get the job details.</h2>
                    <p className="mt-4 max-w-xl text-lg leading-relaxed text-slate-300">
                        We set up and manage it for you. When you can’t pick up, it answers, asks the right questions and leaves you a summary you can act on.
                    </p>
                    <ul className="mt-6 space-y-3 text-slate-200">
                        {['Answers 24/7, on the phone and in website chat', 'Records what the job is, where it is and how urgent', 'Sends the summary to your dashboard and email'].map((p) => (
                            <li key={p} className="flex gap-3">
                                <span aria-hidden="true" className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-400" />
                                {p}
                            </li>
                        ))}
                    </ul>
                    <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
                        <Link href="/ai-receptionist#demo" className={`${primaryButton} ${focusOnDark}`}>
                            Try the Live Demo
                        </Link>
                        <Link href="/ai-receptionist#pricing" className={`${textLink} ${focusOnDark} justify-center text-slate-200`}>
                            30-day pilot: $99 AUD <span aria-hidden="true">→</span>
                        </Link>
                    </div>
                    <nav aria-label="AI receptionist by trade" className="mt-6 flex flex-wrap gap-x-5 text-sm">
                        {tradeLandings.map((t) => (
                            <Link key={t.slug} href={`/${t.slug}`} className={`${focusOnDark} inline-flex min-h-[44px] items-center text-slate-300 underline underline-offset-4 hover:text-white`}>
                                For {t.trade}
                            </Link>
                        ))}
                    </nav>
                </div>
                <div className="mx-auto w-full max-w-md">
                    <JobSummaryCard
                        summary={{
                            urgency: 'Urgent',
                            title: 'Burst pipe • Newstead 4006',
                            caller: 'Sam (example)',
                            fields: [
                                { label: 'Job', value: 'Leak under kitchen sink' },
                                { label: 'Water', value: 'Turned off at the mains' },
                            ],
                            next: 'Call back to confirm a visit time.',
                        }}
                    />
                </div>
            </div>
        </section>
    );
}
