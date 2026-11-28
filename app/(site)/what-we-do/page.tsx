import type { Metadata } from 'next';
import Link from 'next/link';
import SectionHeader from '@/components/SectionHeader';
import Reveal from '@/components/Reveal';
import { getService } from '@/lib/services';

export const metadata: Metadata = {
    title: 'What We Do',
    description:
        'Altiq Design is a Brisbane studio building conversion websites, SaaS and MVPs, AI workflow and document automation, and a 24/7 AI voice receptionist for local businesses.',
    alternates: { canonical: '/what-we-do' },
    openGraph: {
        title: 'What We Do | Altiq Design',
        description: 'Conversion websites, SaaS and MVPs, AI workflow automation and an AI voice receptionist, built in Brisbane.',
        url: '/what-we-do',
        siteName: 'Altiq Design',
        locale: 'en_AU',
        type: 'website',
    },
};

type Block = {
    n: string;
    title: string;
    scope: string;
    summary: string;
    whoFor: string[];
    included: string[];
    href: string;
    cta: string;
    products?: { name: string; url: string }[];
};

const fromService = (slug: string, n: string, title: string): Block => {
    const s = getService(slug)!;
    return {
        n,
        title,
        scope: s.scope,
        summary: s.summary,
        whoFor: s.whoFor.slice(0, 2),
        included: s.included.slice(0, 4),
        href: `/services/${s.slug}`,
        cta: 'See the details',
        products: s.relatedProducts?.map((p) => ({ name: p.name, url: p.url })),
    };
};

const blocks: Block[] = [
    fromService('conversion-websites', '01', 'Web Design & Conversion Websites'),
    fromService('mvp-saas-engineering', '02', 'SaaS & MVP Development'),
    fromService('document-workflow-automation', '03', 'AI Workflows & Document Automation'),
    {
        n: '04',
        title: 'AI Voice Receptionist',
        scope: 'LIVE IN ABOUT A WEEK',
        summary:
            'A 24/7 AI voice and chat receptionist for Brisbane tradies and local clinics. It answers the calls you can’t, captures the job details and sends you a summary, so fewer jobs go to the next business on Google.',
        whoFor: ['Tradies who miss calls while on the tools or after hours.', 'Local clinics and service businesses that need overflow and after-hours cover.'],
        included: [
            'Keep your existing business number and forward missed calls',
            'Caller name, number, suburb and what they need, captured on every call',
            'Urgent vs routine triage, using rules you set',
            'Calendar booking and a 30-day Brisbane pilot from $99',
        ],
        href: '/ai-receptionist',
        cta: 'Explore the AI receptionist',
    },
];

export default function WhatWeDoPage() {
    return (
        <div className="bg-white text-slate-900">
            <main>
                <section className="border-b border-slate-200/70 bg-slate-50/70 px-4 py-20 md:py-24">
                    <div className="mx-auto max-w-6xl">
                        <p className="text-sm font-semibold text-blue-600">Altiq Design · Brisbane</p>
                        <h1 className="mt-3 max-w-3xl text-4xl font-bold leading-[1.1] tracking-tight sm:text-5xl">What we build, and who it’s for.</h1>
                        <p className="mt-6 max-w-2xl text-lg text-slate-600">
                            A small Brisbane studio. We design and build websites, software and automations that win customers and take repetitive work off your plate, and we run our own products too.
                        </p>
                        <div className="mt-8 flex flex-col gap-4 sm:flex-row">
                            <Link href="/booking" className="inline-flex items-center justify-center rounded-full bg-slate-900 px-8 py-3.5 text-base font-semibold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md">
                                Book a Call
                            </Link>
                            <Link href="/contact" className="inline-flex items-center justify-center rounded-full border border-slate-200 bg-white px-8 py-3.5 text-base font-semibold text-slate-900 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md">
                                Send a message
                            </Link>
                        </div>
                    </div>
                </section>

                <section className="px-4 py-20">
                    <div className="mx-auto max-w-6xl">
                        <Reveal>
                            <SectionHeader eyebrow="Services" title="Four ways we can help" />
                        </Reveal>
                        <div className="space-y-8">
                            {blocks.map((b, i) => (
                                <Reveal key={b.title} delay={i * 60}>
                                    <article className="grid gap-8 rounded-3xl border border-slate-200 bg-white p-8 shadow-sm transition-all hover:shadow-md md:p-10 lg:grid-cols-[1.1fr_1fr]">
                                        <div>
                                            <div className="flex items-center gap-3">
                                                <span className="font-mono text-sm font-bold text-slate-400">{b.n}</span>
                                                <span className="rounded-full bg-slate-100 px-3 py-1 font-mono text-xs uppercase tracking-wider text-slate-700">{b.scope}</span>
                                            </div>
                                            <h2 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 md:text-3xl">{b.title}</h2>
                                            <p className="mt-3 text-slate-600">{b.summary}</p>
                                            <p className="mt-5 text-sm font-semibold text-slate-900">Good fit if:</p>
                                            <ul className="mt-2 space-y-1.5 text-sm text-slate-600">
                                                {b.whoFor.map((w) => (
                                                    <li key={w} className="flex gap-2"><span className="text-blue-600" aria-hidden="true">●</span>{w}</li>
                                                ))}
                                            </ul>
                                            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2">
                                                <Link href={b.href} className="group inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900 hover:underline underline-offset-4">
                                                    {b.cta}
                                                    <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">→</span>
                                                </Link>
                                                {b.products?.map((p) => (
                                                    <a key={p.url} href={p.url} target="_blank" rel="noopener noreferrer" className="text-sm text-slate-500 hover:text-slate-900 hover:underline underline-offset-4">
                                                        Built: {p.name} ↗
                                                    </a>
                                                ))}
                                            </div>
                                        </div>
                                        <div className="rounded-2xl bg-slate-50 p-6">
                                            <p className="text-sm font-semibold text-slate-900">What’s included</p>
                                            <ul className="mt-3 space-y-2.5 text-sm text-slate-700">
                                                {b.included.map((x) => (
                                                    <li key={x} className="flex gap-2"><span className="text-blue-600" aria-hidden="true">✓</span>{x}</li>
                                                ))}
                                            </ul>
                                        </div>
                                    </article>
                                </Reveal>
                            ))}
                        </div>
                        <p className="mt-8 text-sm text-slate-500">
                            Also: stuck with a half-built Lovable, Bolt or Cursor prototype?{' '}
                            <Link href="/services/ai-app-rescue" className="font-semibold text-blue-600 hover:underline">AI-app rescue &amp; hardening</Link>.
                        </p>
                    </div>
                </section>

                <section className="border-t border-slate-200/70 bg-slate-50/70 px-4 py-20">
                    <div className="mx-auto max-w-3xl text-center">
                        <h2 className="text-3xl font-bold tracking-tight md:text-4xl">Not sure which fits? Start with a call.</h2>
                        <p className="mt-4 text-slate-600">Twenty minutes, no pitch deck. Tell us what you’re trying to fix and we’ll say plainly whether we can help.</p>
                        <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
                            <Link href="/booking" className="inline-flex items-center justify-center rounded-full bg-slate-900 px-8 py-3.5 text-base font-semibold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md">
                                Book a Call
                            </Link>
                            <Link href="/contact" className="inline-flex items-center justify-center rounded-full border border-slate-200 bg-white px-8 py-3.5 text-base font-semibold text-slate-900 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md">
                                Contact us
                            </Link>
                        </div>
                    </div>
                </section>
            </main>
        </div>
    );
}
