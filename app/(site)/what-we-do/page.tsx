import type { Metadata } from 'next';
import Link from 'next/link';
import { getService } from '@/lib/services';

export const metadata: Metadata = {
    title: 'What We Do',
    description:
        'Altiq Design is a Brisbane studio building custom websites, tailored web apps and software, and a 24/7 AI voice receptionist for local service businesses.',
    alternates: { canonical: '/what-we-do' },
    openGraph: {
        title: 'What We Do | Altiq Design',
        description: 'Custom websites, web apps and software, and an AI voice receptionist, built in Brisbane.',
        url: '/what-we-do',
        siteName: 'Altiq Design',
        locale: 'en_AU',
        type: 'website',
    },
};

const web = getService('conversion-websites')!;
const software = getService('mvp-saas-engineering')!;

// Same three pillars, in the same order, as the homepage.
const pillars: { title: string; text: string; href: string; cta: string; primary?: boolean }[] = [
    { title: web.title, text: web.summary, href: `/services/${web.slug}`, cta: 'See website services', primary: true },
    {
        title: 'AI Voice & Receptionist',
        text: 'A 24/7 AI voice and chat receptionist for local service businesses. It answers the calls you can’t, captures the caller’s details and emails you an instant summary. 30-day Brisbane pilot from $99 AUD.',
        href: '/ai-receptionist',
        cta: 'Try the live demo',
    },
    { title: software.title, text: software.summary, href: `/services/${software.slug}`, cta: 'See software services' },
];

const focus = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600';
const btn = `inline-flex w-full min-h-[48px] items-center justify-center rounded-full bg-blue-600 px-8 py-3 text-base font-medium text-white transition-colors duration-150 hover:bg-blue-700 sm:w-auto ${focus}`;

export default function WhatWeDoPage() {
    return (
        <div className="overflow-x-clip bg-white text-neutral-950">
            <main>
                {/* 1. Intro */}
                <section className="border-b border-neutral-200 px-4 py-20 md:py-28">
                    <div className="mx-auto max-w-6xl">
                        <p className="font-mono text-xs uppercase tracking-[0.16em] text-neutral-500">What we do</p>
                        <h1 className="mt-6 max-w-4xl text-balance text-[2rem] font-semibold leading-[1.05] tracking-[-0.035em] sm:text-6xl">What we build, and who it’s for.</h1>
                        <p className="mt-6 max-w-xl text-lg leading-relaxed text-neutral-600 md:text-xl">
                            A small Brisbane studio. We design and build websites, software and AI receptionists for local businesses, and we run our own products too.
                        </p>
                    </div>
                </section>

                {/* 2. Three pillars */}
                <section className="bg-stone-50 px-4 py-24 md:py-32">
                    <div className="mx-auto max-w-6xl">
                        <ul className="grid gap-x-10 md:grid-cols-3">
                            {pillars.map(({ title, text, href, cta, primary }, i) => (
                                <li key={title}>
                                    <Link
                                        href={href}
                                        className={`group flex h-full flex-col border-t py-8 ${primary ? 'border-neutral-950' : 'border-neutral-300'} ${focus}`}
                                    >
                                        <span className="font-mono text-xs tracking-[0.16em] text-neutral-500">{String(i + 1).padStart(2, '0')}</span>
                                        <h2 className="mt-6 text-2xl font-semibold tracking-tight">{title}</h2>
                                        <p className="mt-3 flex-1 leading-relaxed text-neutral-600">{text}</p>
                                        <span className="mt-6 inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-neutral-950 underline-offset-4 group-hover:underline">
                                            {cta}
                                            <span aria-hidden="true" className="transition-transform duration-150 group-hover:translate-x-1 motion-reduce:transition-none">→</span>
                                        </span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                        <p className="mt-8 text-sm text-neutral-600">
                            Also: <Link href="/services/document-workflow-automation" className="inline-flex min-h-[44px] items-center font-medium text-neutral-950 underline underline-offset-4">document automation</Link> and{' '}
                            <Link href="/services/ai-app-rescue" className="inline-flex min-h-[44px] items-center font-medium text-neutral-950 underline underline-offset-4">AI-app rescue</Link>.
                        </p>
                    </div>
                </section>

                {/* 3. Closing CTA */}
                <section className="bg-neutral-950 px-4 py-24 text-white md:py-32">
                    <div className="mx-auto max-w-6xl">
                        <h2 className="max-w-3xl text-balance text-3xl font-semibold leading-[1.08] tracking-[-0.03em] md:text-5xl">Not sure which fits? Start with a call.</h2>
                        <p className="mt-5 max-w-xl text-neutral-400">Twenty minutes, no pitch deck. Tell us what you’re trying to fix and we’ll say plainly whether we can help.</p>
                        <div className="mt-10">
                            <Link href="/booking" className={`${btn} !outline-blue-400`}>Book a Call</Link>
                        </div>
                    </div>
                </section>
            </main>
        </div>
    );
}
