import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import AuditTool from '@/components/audit/AuditTool';
import { auditEnabled } from '@/lib/audit/store';
import { cleanKey } from '@/lib/audit/turnstile';
import { pageMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = pageMetadata({
    title: 'Free Website Audit for Brisbane & Australian Businesses',
    description:
        'Free website health check: mobile speed, technical SEO, accessibility and how easily customers can contact you, with practical fixes. No email needed.',
    path: '/website-audit',
});

const CHECKS = [
    ['Performance', 'Google PageSpeed mobile score and lab measurements such as Largest Contentful Paint.'],
    ['Technical SEO', 'Titles, descriptions, headings, canonical, robots.txt, sitemap, structured data and broken links.'],
    ['Mobile usability', 'Viewport setup and tap target size.'],
    ['Accessibility', 'Lighthouse tests, image alt text, form labels and page structure.'],
    ['Customer conversion', 'Phone, contact and booking options a visitor can find.'],
    ['Technical health', 'HTTPS, redirects, errors and files that fail to load.'],
];

export default function WebsiteAuditPage() {
    if (!auditEnabled()) notFound();

    return (
        <main className="bg-slate-50 pb-12">
            <AuditTool
                siteKey={cleanKey(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY)}
                intro={
                    <>
                        <p className="text-sm font-semibold text-cyan-200">Altiq Design · Brisbane</p>
                        <h1 className="mt-2 text-balance text-3xl font-bold tracking-tight sm:text-4xl">Free Website Audit for Australian Businesses</h1>
                        <p className="mt-3 text-lg leading-relaxed text-slate-300">See your website’s health and what to fix first. No email address is needed to see the results.</p>
                    </>
                }
            />
            <div className="mx-auto max-w-4xl px-4 sm:px-6">
                <section className="mt-12">
                    <h2 className="text-xl font-semibold tracking-tight text-navy">What the audit checks</h2>
                    <dl className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {CHECKS.map(([name, text]) => (
                            <div key={name} className="rounded-xl border border-slate-200 bg-white p-4">
                                <dt className="font-semibold text-navy">{name}</dt>
                                <dd className="mt-1 text-sm leading-relaxed text-slate-600">{text}</dd>
                            </div>
                        ))}
                    </dl>
                    <p className="mt-4 text-sm leading-relaxed text-slate-600">
                        It is an automated check of one page and up to 20 of its links. It does not predict Google rankings, measure your real visitors or open your site in a browser to
                        inspect the layout. We respect robots.txt and never submit forms or try to sign in.
                    </p>
                </section>
            </div>
        </main>
    );
}
