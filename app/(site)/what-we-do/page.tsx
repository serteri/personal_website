import type { Metadata } from 'next';
import Link from 'next/link';
import { Code2, Globe, PhoneCall, type LucideIcon } from 'lucide-react';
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
const pillars: { title: string; text: string; href: string; cta: string; icon: LucideIcon; primary?: boolean }[] = [
    { title: web.title, text: web.summary, href: `/services/${web.slug}`, cta: 'See website services', icon: Globe, primary: true },
    {
        title: 'AI Voice & Receptionist',
        text: 'A 24/7 AI voice and chat receptionist for local service businesses. It answers the calls you can’t, captures the caller’s details and emails you an instant summary. 30-day Brisbane pilot from $99 AUD.',
        href: '/ai-receptionist',
        cta: 'Try the live demo',
        icon: PhoneCall,
    },
    { title: software.title, text: software.summary, href: `/services/${software.slug}`, cta: 'See software services', icon: Code2 },
];

const btn =
    'inline-flex w-full min-h-[48px] items-center justify-center rounded-full bg-slate-900 px-8 py-3.5 text-base font-semibold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md sm:w-auto';

export default function WhatWeDoPage() {
    return (
        <div className="bg-white text-slate-900">
            <main>
                {/* 1. Intro */}
                <section className="border-b border-slate-200/70 bg-slate-50/70 px-4 py-16 md:py-24">
                    <div className="mx-auto max-w-6xl">
                        <h1 className="max-w-3xl text-balance text-3xl font-bold leading-[1.1] tracking-tight sm:text-5xl">What we build, and who it’s for.</h1>
                        <p className="mt-5 max-w-2xl text-lg text-slate-600">
                            A small Brisbane studio. We design and build websites, software and AI receptionists for local businesses, and we run our own products too.
                        </p>
                    </div>
                </section>

                {/* 2. Three pillars */}
                <section className="px-4 py-16 md:py-24">
                    <div className="mx-auto max-w-6xl">
                        <ul className="grid gap-6 md:grid-cols-3">
                            {pillars.map(({ title, text, href, cta, icon: Icon, primary }) => (
                                <li key={title}>
                                    <Link
                                        href={href}
                                        className={`group flex h-full flex-col rounded-3xl border bg-white p-8 shadow-sm transition-all hover:-translate-y-1 hover:shadow-md ${
                                            primary ? 'border-blue-200 ring-1 ring-blue-100' : 'border-slate-200'
                                        }`}
                                    >
                                        <span className={`flex h-12 w-12 items-center justify-center rounded-2xl ${primary ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700'}`}>
                                            <Icon className="h-6 w-6" aria-hidden="true" />
                                        </span>
                                        <h2 className="mt-6 text-xl font-bold tracking-tight">{title}</h2>
                                        <p className="mt-3 flex-1 leading-relaxed text-slate-600">{text}</p>
                                        <span className="mt-6 inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-blue-700">
                                            {cta}
                                            <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">→</span>
                                        </span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                        <p className="mt-8 text-sm text-slate-500">
                            Also: <Link href="/services/document-workflow-automation" className="font-semibold text-blue-700 hover:underline underline-offset-4">document automation</Link> and{' '}
                            <Link href="/services/ai-app-rescue" className="font-semibold text-blue-700 hover:underline underline-offset-4">AI-app rescue</Link>.
                        </p>
                    </div>
                </section>

                {/* 3. Closing CTA */}
                <section className="border-t border-slate-200/70 bg-slate-50/70 px-4 py-16 md:py-24">
                    <div className="mx-auto max-w-2xl text-center">
                        <h2 className="text-balance text-2xl font-bold tracking-tight md:text-4xl">Not sure which fits? Start with a call.</h2>
                        <p className="mt-4 text-slate-600">Twenty minutes, no pitch deck. Tell us what you’re trying to fix and we’ll say plainly whether we can help.</p>
                        <div className="mt-8">
                            <Link href="/booking" className={btn}>Book a Call</Link>
                        </div>
                    </div>
                </section>
            </main>
        </div>
    );
}
