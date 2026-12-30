import { LOGO_URL } from '@/lib/brand';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getGuide, guides } from '@/lib/guides';
import { jsonLd, pageMetadata, SITE } from '@/lib/seo';

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => guides.map((g) => ({ slug: g.slug }));

export async function generateMetadata({ params }: Props) {
    const g = getGuide((await params).slug);
    return g ? pageMetadata({ title: g.seoTitle, description: g.description, path: `/guides/${g.slug}` }) : {};
}

export default async function Page({ params }: Props) {
    const g = getGuide((await params).slug);
    if (!g) notFound();
    const article = {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: g.title,
        description: g.description,
        dateModified: g.updated,
        url: `${SITE}/guides/${g.slug}`,
        author: { '@type': 'Organization', name: 'Altiq Design', url: SITE, logo: LOGO_URL },
    };
    const link = 'inline-flex min-h-[44px] items-center font-medium underline underline-offset-4';

    return (
        <main className="bg-white px-4 py-16 text-neutral-950 md:py-24">
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(article) }} />
            <article className="mx-auto max-w-2xl">
                <Link href="/guides" className={`${link} text-sm text-neutral-600`}>All guides</Link>
                <h1 className="mt-4 text-balance text-3xl font-semibold leading-tight tracking-tight md:text-4xl">{g.title}</h1>
                <p className="mt-3 text-sm text-neutral-500">
                    Altiq Design, Albion, Brisbane. Updated {new Date(g.updated).toLocaleDateString('en-AU', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}.
                </p>
                <p className="mt-6 text-lg leading-relaxed">{g.intro}</p>
                {g.sections.map((s) => (
                    <section key={s.heading} className="mt-10">
                        <h2 className="text-2xl font-semibold tracking-tight">{s.heading}</h2>
                        {s.paragraphs?.map((p) => <p key={p} className="mt-4 leading-relaxed text-neutral-700">{p}</p>)}
                        {s.list && (
                            <ul className="mt-4 list-disc space-y-2 pl-5 leading-relaxed text-neutral-700">
                                {s.list.map((i) => <li key={i}>{i}</li>)}
                            </ul>
                        )}
                        {s.code && (
                            <figure className="mt-4">
                                <figcaption className="text-sm text-neutral-500">{s.code.label}</figcaption>
                                <pre tabIndex={0} className="mt-2 overflow-x-auto rounded-xl bg-neutral-950 p-4 text-sm leading-relaxed text-neutral-100"><code>{s.code.text}</code></pre>
                            </figure>
                        )}
                    </section>
                ))}
                {g.sources && (
                    <section className="mt-12">
                        <h2 className="text-lg font-semibold tracking-tight">Sources</h2>
                        {g.sourcesChecked && <p className="mt-2 text-sm text-neutral-500">Read on {new Date(g.sourcesChecked).toLocaleDateString('en-AU', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}. Pages can change.</p>}
                        <ul className="mt-3 list-disc pl-5 text-sm leading-relaxed text-neutral-700">
                            {g.sources.map((x) => (
                                <li key={x.url}><a href={x.url} rel="noreferrer nofollow" target="_blank" className="inline-flex min-h-[44px] items-center break-words underline underline-offset-4">{x.label}</a></li>
                            ))}
                        </ul>
                    </section>
                )}
                <aside className="mt-12 border-t border-neutral-950 pt-6">
                    {g.cta && (
                        <>
                            <h2 className="text-xl font-semibold tracking-tight">{g.cta.heading}</h2>
                            <p className="mt-2 leading-relaxed text-neutral-700">{g.cta.text}</p>
                        </>
                    )}
                    <p className="flex flex-col gap-x-8 sm:flex-row sm:flex-wrap">
                        <Link href={g.related.href} className={link}>{g.related.label}</Link>
                        {!g.cta && <Link href="/ai-receptionist#demo" className={link}>Try the live demo</Link>}
                        <Link href="/booking" className={link}>Book a 20-minute call</Link>
                    </p>
                </aside>
            </article>
        </main>
    );
}
