import Link from 'next/link'
import EditorialHeader from '@/components/EditorialHeader'
import JobSummaryCard from '@/components/JobSummaryCard'
import PlanCheckoutButton from '@/components/PlanCheckoutButton'
import { guides } from '@/lib/guides'
import { tradeLandings, type TradeLanding } from '@/lib/tradeLandings'

const SITE = 'https://www.altiqdesign.com'

// "<" escaped so the JSON can never close the script tag
const jsonLd = (data: object) => JSON.stringify(data).replace(/</g, '\\u003c')

export default function TradeLandingPage({ t }: { t: TradeLanding }) {
    const url = `${SITE}/${t.slug}`
    const service = {
        '@context': 'https://schema.org',
        '@type': 'Service',
        name: t.serviceName,
        serviceType: 'AI receptionist and after-hours call answering',
        description: t.serviceDescription,
        url,
        areaServed: { '@type': 'AdministrativeArea', name: 'Brisbane, QLD, Australia' },
        provider: { '@type': 'ProfessionalService', name: 'Altiq Design', url: SITE, telephone: '0432 672 696' },
        audience: { '@type': 'Audience', audienceType: `Brisbane ${t.trade}` },
    }
    const faq = {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: t.faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    }
    const others = tradeLandings.filter((o) => o.slug !== t.slug)
    const guide = guides.find((g) => g.related.href === `/${t.slug}`)

    const focus = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600'
    const focusDark = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-400'
    const btn = 'inline-flex min-h-[48px] w-full items-center justify-center rounded-full bg-blue-600 px-8 py-3 text-base font-medium text-white transition-colors duration-150 hover:bg-blue-700 sm:w-auto'
    const textLink = 'inline-flex min-h-[44px] items-center text-base font-medium text-neutral-700 underline-offset-4 transition-colors duration-150 hover:text-neutral-950 hover:underline'

    return (
        <div className="overflow-x-clip bg-white text-neutral-950">
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(service) }} />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(faq) }} />
            <main>
                {/* Hero */}
                <section className="border-b border-neutral-200 bg-white px-4">
                    <div className="mx-auto max-w-6xl pb-20 pt-8 md:py-28">
                        <p className="font-mono text-xs uppercase tracking-[0.16em] text-neutral-500">{t.eyebrow}</p>
                        <h1 className="mt-6 max-w-4xl text-balance text-[1.75rem] font-semibold leading-[1.08] tracking-[-0.035em] sm:text-5xl md:text-6xl">{t.heading}</h1>
                        <p className="mt-3 max-w-2xl text-balance text-lg font-medium leading-snug md:text-2xl">{t.tagline}</p>
                        <p className="mt-4 max-w-xl text-base leading-relaxed text-neutral-600 md:mt-6 md:text-xl">{t.subhead}</p>
                        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-8 md:mt-10">
                            <Link href="/ai-receptionist#demo" className={`${btn} ${focus}`}>Try the live demo</Link>
                            <Link href="/ai-receptionist#pricing" className={`${textLink} ${focus}`}>Or start the 30-day pilot, $99 AUD →</Link>
                            <Link href="/booking" className={`${textLink} ${focus}`}>Book a 20-minute call</Link>
                        </div>
                        <p className="mt-8 font-mono text-xs uppercase tracking-[0.12em] text-neutral-500">$99 AUD 30-day pilot · $0 setup fee · keep your existing number · cancel anytime</p>
                    </div>
                </section>

                {/* Problems */}
                <section className="bg-white px-4 py-20 md:py-24">
                    <div className="mx-auto max-w-6xl">
                        <h2 className="max-w-3xl text-2xl font-semibold tracking-tight md:text-3xl">Where {t.trade} lose calls</h2>
                        <div className="mt-10 grid gap-x-10 md:grid-cols-3">
                            {t.problems.map((p) => (
                                <div key={p.title} className="border-t border-neutral-950 py-6">
                                    <h3 className="text-lg font-semibold tracking-tight">{p.title}</h3>
                                    <p className="mt-3 leading-relaxed text-neutral-600">{p.text}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Scenarios */}
                <section className="bg-stone-50 px-4 py-24 md:py-32">
                    <div className="mx-auto max-w-6xl">
                        <EditorialHeader index="01" eyebrow="Real jobs, real calls" title={t.scenariosTitle} description={t.scenariosIntro} />
                        <div className="mt-14 grid gap-x-10 md:mt-20 md:grid-cols-2 lg:grid-cols-3">
                            {t.scenarios.map((s) => (
                                <div key={s.title} className="border-t border-neutral-300 py-8">
                                    <h3 className="text-xl font-semibold tracking-tight">{s.title}</h3>
                                    <p className="mt-3 leading-relaxed text-neutral-600">{s.text}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Triage + what's captured */}
                <section className="bg-white px-4 py-24 md:py-32">
                    <div className="mx-auto max-w-6xl">
                        <EditorialHeader index="02" eyebrow="Triage" title={t.triageTitle} description="Sam asks the same triage questions on every call, at 2pm or 2am. Custom urgent and routine rules are part of the Growth plan." />
                        <div className="mt-14 grid gap-x-10 md:mt-20 md:grid-cols-2">
                            <div className="border-t border-neutral-950 py-8">
                                <h3 className="text-xl font-semibold tracking-tight">Treated as urgent</h3>
                                <ul className="mt-5 space-y-3 text-neutral-700">
                                    {t.urgent.map((u) => (
                                        <li key={u} className="flex gap-3"><span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-red-600" aria-hidden="true" />{u}</li>
                                    ))}
                                </ul>
                            </div>
                            <div className="border-t border-neutral-300 py-8">
                                <h3 className="text-xl font-semibold tracking-tight">Can wait until you’re free</h3>
                                <ul className="mt-5 space-y-3 text-neutral-700">
                                    {t.routine.map((r) => (
                                        <li key={r} className="flex gap-3"><span className="mt-2 h-2 w-2 shrink-0 rounded-full border border-neutral-400" aria-hidden="true" />{r}</li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                        <div className="mt-6 rounded-lg bg-neutral-950 p-8 text-white md:p-10">
                            <h3 className="text-xl font-semibold tracking-tight">Every call, captured for you</h3>
                            <ul className="mt-5 grid gap-3 text-neutral-300 sm:grid-cols-2">
                                {t.captured.map((c) => (
                                    <li key={c} className="flex gap-3"><span className="text-white" aria-hidden="true">✓</span>{c}</li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </section>

                {/* Questions + example summaries */}
                <section className="border-t border-neutral-200 bg-white px-4 py-24 md:py-32">
                    <div className="mx-auto max-w-6xl">
                        <h2 className="max-w-3xl text-2xl font-semibold tracking-tight md:text-3xl">What a {t.tradeSingular}’s receptionist asks, and what you get back</h2>
                        <div className="mt-10 grid gap-10 lg:grid-cols-3">
                            <ol className="space-y-4">
                                {t.questions.map((q, i) => (
                                    <li key={q} className="flex gap-4 border-t border-neutral-300 pt-4">
                                        <span className="font-mono text-xs leading-6 text-neutral-500">{String(i + 1).padStart(2, '0')}</span>
                                        <span>{q}</span>
                                    </li>
                                ))}
                            </ol>
                            <div className="grid gap-6 sm:grid-cols-2 lg:col-span-2">
                                {t.examples.map((e) => (
                                    <JobSummaryCard key={e.title} summary={e} />
                                ))}
                            </div>
                        </div>
                        <dl className="mt-16 grid gap-x-10 md:grid-cols-3">
                            {t.benefits.map((b) => (
                                <div key={b.title} className="border-t border-neutral-950 py-6">
                                    <dt className="text-lg font-semibold tracking-tight">{b.title}</dt>
                                    <dd className="mt-3 leading-relaxed text-neutral-600">{b.text}</dd>
                                </div>
                            ))}
                        </dl>
                    </div>
                </section>

                {/* How it works */}
                <section className="bg-stone-50 px-4 py-24 md:py-32">
                    <div className="mx-auto max-w-6xl">
                        <EditorialHeader index="03" eyebrow="How it works" title="Live in three simple steps" />
                        <div className="mt-14 grid gap-x-10 md:mt-20 md:grid-cols-3">
                            {t.steps.map((s, i) => (
                                <div key={s.title} className="border-t border-neutral-300 py-8">
                                    <span className="font-mono text-xs tracking-[0.16em] text-neutral-500">{String(i + 1).padStart(2, '0')}</span>
                                    <h3 className="mt-6 text-2xl font-semibold tracking-tight">{s.title}</h3>
                                    <p className="mt-3 leading-relaxed text-neutral-600">{s.text}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Price and next step */}
                <section className="border-t border-neutral-200 bg-stone-50 px-4 py-20 md:py-24">
                    <div className="mx-auto max-w-6xl">
                        <h2 className="max-w-3xl text-2xl font-semibold tracking-tight md:text-3xl">What it costs a {t.tradeSingular} business</h2>
                        <dl className="mt-10 grid gap-x-10 md:grid-cols-3">
                            {[
                                ['30-day pilot', '$99 AUD once', '100 voice minutes. No setup fee.'],
                                ['Starter', '$149 AUD a month', '150 voice minutes, then $0.60 a minute.'],
                                ['Growth', '$249 AUD a month', '400 voice minutes, then $0.50 a minute.'],
                            ].map(([name, price, note]) => (
                                <div key={name} className="border-t border-neutral-950 py-6">
                                    <dt className="text-lg font-semibold tracking-tight">{name}</dt>
                                    <dd className="mt-2 text-2xl font-semibold">{price}</dd>
                                    <dd className="mt-2 leading-relaxed text-neutral-600">{note}</dd>
                                </div>
                            ))}
                        </dl>
                        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-8">
                            <Link href="/booking" className={`${btn} ${focus}`}>Book a 20-minute call</Link>
                            <Link href="/contact" className={`${textLink} ${focus}`}>Send an enquiry</Link>
                            <Link href="/ai-receptionist#pricing" className={`${textLink} ${focus}`}>Compare what each plan includes →</Link>
                        </div>
                        {guide && (
                            <p className="mt-4">
                                <Link href={`/guides/${guide.slug}`} className={`${textLink} ${focus}`}>Guide: {guide.title}</Link>
                            </p>
                        )}
                    </div>
                </section>

                {/* FAQ */}
                <section className="bg-white px-4 py-24 md:py-32">
                    <div className="mx-auto max-w-3xl">
                        <EditorialHeader index="04" eyebrow="FAQ" title={`Questions from Brisbane ${t.trade}`} />
                        <div className="mt-12 border-b border-neutral-300">
                            {t.faqs.map((f) => (
                                <details key={f.q} className="group border-t border-neutral-300">
                                    <summary className={`flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-4 py-4 text-lg font-semibold tracking-tight ${focus}`}>
                                        {f.q}
                                        <span aria-hidden="true" className="font-mono text-neutral-500 transition-transform duration-200 group-open:rotate-45">+</span>
                                    </summary>
                                    <p className="max-w-2xl pb-6 leading-relaxed text-neutral-600">{f.a}</p>
                                </details>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Bottom CTA + internal links */}
                <section className="bg-neutral-950 px-4 py-24 text-white md:py-32">
                    <div className="mx-auto max-w-6xl">
                        <h2 className="max-w-3xl text-balance text-3xl font-semibold leading-[1.08] tracking-[-0.03em] md:text-5xl">Hear it handle a {t.tradeSingular} call before you decide.</h2>
                        <p className="mt-5 max-w-xl text-neutral-400">Based in Albion, Brisbane. Built and configured locally for your business.</p>
                        <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-8">
                            <PlanCheckoutButton plan="pilot" className={`${btn} ${focusDark}`}>Start 30-Day Pilot — $99</PlanCheckoutButton>
                            <Link href="/ai-receptionist#demo" className={`${textLink} !text-neutral-300 hover:!text-white ${focusDark}`}>Or try the live demo first →</Link>
                        </div>
                        <nav aria-label="Related pages" className="mt-10 flex flex-wrap gap-x-6 border-t border-white/15 pt-4 text-sm">
                            <Link href="/ai-receptionist#pricing" className={`inline-flex min-h-[44px] items-center font-medium text-neutral-300 underline-offset-4 hover:text-white hover:underline ${focusDark}`}>Pricing</Link>
                            <Link href="/ai-receptionist" className={`inline-flex min-h-[44px] items-center font-medium text-neutral-300 underline-offset-4 hover:text-white hover:underline ${focusDark}`}>AI receptionist overview</Link>
                            {others.map((o) => (
                                <Link key={o.slug} href={`/${o.slug}`} className={`inline-flex min-h-[44px] items-center font-medium text-neutral-300 underline-offset-4 hover:text-white hover:underline ${focusDark}`}>
                                    For Brisbane {o.trade}
                                </Link>
                            ))}
                        </nav>
                    </div>
                </section>
            </main>
        </div>
    )
}
