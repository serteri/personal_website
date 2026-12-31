import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import EditorialHeader from "@/components/EditorialHeader";
import { notFound } from "next/navigation";
import { getService, services } from "@/lib/services";
import { getCaseStudy } from "@/lib/caseStudies";
import { guides } from "@/lib/guides";
import TrackServiceView from "@/components/TrackServiceView";
import AppRescueForm from "@/components/AppRescueForm";
import { SITE, jsonLd, pageMetadata } from "@/lib/seo";

type Params = Promise<{ slug: string }>;

export function generateStaticParams() {
    return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
    const { slug } = await params;
    const s = getService(slug);
    if (!s) return {};
    return pageMetadata({ title: s.seo.title, description: s.seo.description, path: `/services/${s.slug}` });
}

const focus = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600";
const btn = `inline-flex w-full min-h-[48px] items-center justify-center rounded-full bg-blue-600 px-8 py-3 text-base font-medium text-white transition-colors duration-150 hover:bg-blue-700 sm:w-auto ${focus}`;

export default async function ServicePage({ params }: { params: Params }) {
    const { slug } = await params;
    const s = getService(slug);
    if (!s) notFound();

    const timeline = /\d/.test(s.scope) ? s.scope.toLowerCase() : null;

    const url = `${SITE}/services/${s.slug}`;
    const schema = [
        {
            "@context": "https://schema.org",
            "@type": "Service",
            name: s.title,
            description: s.seo.description,
            url,
            areaServed: s.delivery
                ? [{ "@type": "AdministrativeArea", name: "Brisbane, QLD, Australia" }, { "@type": "Country", name: "Australia" }, "Worldwide (remote)"]
                : { "@type": "AdministrativeArea", name: "Brisbane, QLD, Australia" },
            provider: { "@type": "ProfessionalService", name: "Altiq Design", url: SITE },
        },
        {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
                { "@type": "ListItem", position: 1, name: "Home", item: SITE },
                { "@type": "ListItem", position: 2, name: "Services", item: `${SITE}/what-we-do` },
                { "@type": "ListItem", position: 3, name: s.title, item: url },
            ],
        },
        ...(s.faqs
            ? [{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: s.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }]
            : []),
    ];
    const related = s.related.map((slug) =>
        slug === "ai-receptionist"
            ? { href: "/ai-receptionist", label: "AI Receptionist & Lead Automation" }
            : { href: `/services/${slug}`, label: getService(slug)!.title }
    );
    const examples = s.caseStudies.map((slug) => ({ href: `/case-studies/${slug}`, label: `${getCaseStudy(slug)!.title} case study` }));

    return (
        <main className="overflow-x-clip bg-white text-neutral-950">
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(schema) }} />
            <TrackServiceView service={s.slug} />
            {/* Header */}
            <section className="border-b border-neutral-200 bg-white px-4 py-20 md:py-28">
                <div className="mx-auto max-w-6xl">
                    <Link href="/what-we-do" className={`inline-flex min-h-[44px] items-center font-mono text-xs uppercase tracking-[0.16em] text-neutral-500 transition-colors duration-150 hover:text-neutral-950 ${focus}`}>
                        ← All services
                    </Link>
                    <h1 className="mt-6 max-w-4xl text-balance text-[2rem] font-semibold leading-[1.05] tracking-[-0.035em] sm:text-6xl">{s.seo.h1}</h1>
                    <p className="mt-6 max-w-xl text-lg leading-relaxed text-neutral-600 md:text-xl">{s.summary}</p>
                    <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
                        {s.cta ? (
                            <>
                                <a href="#enquiry" className={btn}>{s.cta}</a>
                                <Link href="/booking" className={`inline-flex min-h-[44px] items-center font-medium underline underline-offset-4 ${focus}`}>
                                    Or book a call
                                </Link>
                            </>
                        ) : (
                            <>
                                <Link href="/booking" className={btn}>
                                    Book a Call
                                </Link>
                                <Link href="/contact" className={`inline-flex min-h-[44px] items-center font-medium underline underline-offset-4 ${focus}`}>
                                    Or send an enquiry
                                </Link>
                            </>
                        )}
                    </div>
                    {s.delivery && <p className="mt-6 max-w-xl text-neutral-600">{s.delivery}</p>}
                    {s.technologies && (
                        <div className="mt-8">
                            <h2 className="font-mono text-xs uppercase tracking-[0.16em] text-neutral-500">Technologies we work with</h2>
                            <ul className="mt-3 flex flex-wrap gap-2">
                                {s.technologies.map((t) => (
                                    <li key={t} className="rounded-full border border-neutral-300 px-3 py-1 text-sm text-neutral-800">{t}</li>
                                ))}
                            </ul>
                        </div>
                    )}
                    {timeline && <p className="mt-6 font-mono text-xs uppercase tracking-[0.12em] text-neutral-500">Typical timeline from kickoff: {timeline}</p>}
                </div>
            </section>

            {s.packages && (
                <section id="packages" aria-labelledby="packages-title" className="scroll-mt-20 border-b border-neutral-200 bg-stone-50 px-4 py-20 md:py-24">
                    <div className="mx-auto max-w-6xl">
                        <h2 id="packages-title" className="text-2xl font-semibold tracking-tight md:text-3xl">Ways to start</h2>
                        <p className="mt-4 max-w-2xl leading-relaxed text-neutral-600">Scope and price are agreed in writing before any work starts. Prices are in Australian dollars and include GST where it applies.</p>
                        <ul className="mt-10 grid gap-5 lg:grid-cols-3">
                            {s.packages.map((p) => (
                                <li key={p.name} className="flex flex-col rounded-2xl border border-neutral-300 bg-white p-6">
                                    <h3 className="text-lg font-semibold tracking-tight">{p.name}</h3>
                                    <p className="mt-2 text-3xl font-semibold tracking-tight">{p.price}</p>
                                    <p className="mt-3 text-neutral-700">{p.summary}</p>
                                    <ul className="mt-5 space-y-2 border-t border-neutral-200 pt-5 text-sm text-neutral-700">
                                        {p.includes.map((item) => (
                                            <li key={item} className="flex gap-2.5">
                                                <span aria-hidden="true">✓</span>
                                                {item}
                                            </li>
                                        ))}
                                    </ul>
                                    <p className="mt-5 text-sm text-neutral-600">{p.limits}</p>
                                    <a href="#enquiry" className={`mt-auto inline-flex min-h-[44px] items-center pt-4 text-sm font-semibold underline underline-offset-4 ${focus}`}>
                                        Ask about the {p.name}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>
                </section>
            )}

            {/* Benefits + local context */}
            <section className="bg-white px-4 py-20 md:py-24">
                <div className="mx-auto grid max-w-6xl gap-x-10 gap-y-12 md:grid-cols-2">
                    <div>
                        <h2 className="text-2xl font-semibold tracking-tight">What changes for your business</h2>
                        <ul className="mt-6 space-y-3 text-neutral-700">
                            {s.benefits.map((b) => (
                                <li key={b} className="flex gap-3">
                                    <span className="mt-2.5 h-px w-4 shrink-0 bg-neutral-950" aria-hidden="true" />
                                    {b}
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div>
                        <h2 className="text-2xl font-semibold tracking-tight">{s.local.title}</h2>
                        <p className="mt-6 leading-relaxed text-neutral-600">{s.local.text}</p>
                    </div>
                </div>
            </section>

            {/* What you get */}
            <section className="bg-stone-50 px-4 py-24 md:py-32">
                <div className="mx-auto grid max-w-6xl gap-x-10 md:grid-cols-2">
                    <div className="border-t border-neutral-950 py-8">
                        <p className="font-mono text-xs uppercase tracking-[0.16em] text-neutral-500"><span className="text-neutral-900">01</span> / Fit</p>
                        <h2 className="mt-4 text-2xl font-semibold tracking-tight">Good fit if</h2>
                        <ul className="mt-6 space-y-3 text-neutral-600">
                            {s.whoFor.map((w) => (
                                <li key={w} className="flex gap-3">
                                    <span className="mt-2.5 h-px w-4 shrink-0 bg-neutral-950" aria-hidden="true" />
                                    {w}
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div className="border-t border-neutral-300 py-8 md:border-neutral-950">
                        <p className="font-mono text-xs uppercase tracking-[0.16em] text-neutral-500"><span className="text-neutral-900">02</span> / Scope</p>
                        <h2 className="mt-4 text-2xl font-semibold tracking-tight">What you get</h2>
                        <ul className="mt-6 space-y-3 text-neutral-700">
                            {s.included.map((item) => (
                                <li key={item} className="flex gap-3">
                                    <span className="text-neutral-950" aria-hidden="true">✓</span>
                                    {item}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </section>

            {s.sections?.map((sec, i) => (
                <section key={sec.title} className={`${i % 2 ? "bg-stone-50" : "bg-white"} border-t border-neutral-200 px-4 py-20 md:py-24`}>
                    <div className="mx-auto max-w-6xl">
                        <h2 className="max-w-3xl text-balance text-2xl font-semibold tracking-tight md:text-3xl">{sec.title}</h2>
                        {sec.intro && <p className="mt-4 max-w-2xl leading-relaxed text-neutral-600">{sec.intro}</p>}
                        <div className="mt-10 grid gap-x-10 md:grid-cols-2">
                            {sec.items.map((item) => (
                                <div key={item.title} className="border-t border-neutral-300 py-6">
                                    <h3 className="text-lg font-semibold tracking-tight">{item.title}</h3>
                                    <p className="mt-2 leading-relaxed text-neutral-600">{item.text}</p>
                                    {item.delivers && <p className="mt-3 text-sm text-neutral-800"><span className="font-semibold">You get:</span> {item.delivers}</p>}
                                </div>
                            ))}
                        </div>
                        {i === 0 && (
                            <p className="mt-6 text-neutral-700">
                                Not sure which applies?{" "}
                                <Link href={s.cta ? "#enquiry" : "/contact"} className={`inline-flex min-h-[44px] items-center font-medium underline underline-offset-4 ${focus}`}>Describe the problem in an enquiry</Link>
                            </p>
                        )}
                    </div>
                </section>
            ))}

            {s.faqs && (
                <section className="border-t border-neutral-200 bg-white px-4 py-20 md:py-24">
                    <div className="mx-auto max-w-3xl">
                        <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">Common questions</h2>
                        <div className="mt-8 border-b border-neutral-300">
                            {s.faqs.map((f) => (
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
            )}

            {/* Real examples */}
            {s.relatedProducts && s.relatedProducts.length > 0 && (
                <section className="bg-white px-4 py-24 md:py-32">
                    <div className="mx-auto max-w-6xl">
                        <EditorialHeader index="03" eyebrow="Selected work" title="Our own products, built by us" description={s.productsNote} />
                        <ul className={`mt-14 grid gap-x-10 gap-y-14 md:mt-20 ${s.relatedProducts.length > 2 ? "md:grid-cols-3" : "md:grid-cols-2"}`}>
                            {s.relatedProducts.map((prod) => (
                                <li key={prod.name} className="flex flex-col">
                                    {prod.image && (
                                        <div className="relative aspect-[3/2] overflow-hidden rounded-lg border border-neutral-300 bg-neutral-100">
                                            <Image
                                                src={prod.image}
                                                alt={`${prod.name} website screenshot`}
                                                fill
                                                sizes="(min-width: 1024px) 560px, (min-width: 768px) 45vw, 100vw"
                                                className="object-cover object-top"
                                            />
                                        </div>
                                    )}
                                    <div className="flex flex-1 flex-col pt-5">
                                        <h3 className="text-xl font-semibold tracking-tight">{prod.name}</h3>
                                        <p className="mt-2 text-neutral-600">{prod.benefit}</p>
                                        <a
                                            href={prod.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className={`mt-auto inline-flex min-h-[44px] items-center pt-3 text-sm font-medium text-neutral-950 underline underline-offset-4 ${focus}`}
                                        >
                                            Visit {prod.url.replace("https://", "")} ↗
                                        </a>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>
                </section>
            )}

            {/* Process */}
            <section className="bg-stone-50 px-4 py-24 md:py-32">
                <div className="mx-auto max-w-6xl">
                    <EditorialHeader index="04" eyebrow="Process" title="How it works" />
                    <ol className={`mt-14 grid gap-x-8 md:mt-20 ${s.process.length > 3 ? "md:grid-cols-2 lg:grid-cols-5" : "md:grid-cols-3"}`}>
                        {s.process.map((step, i) => (
                            <li key={step.title} className="border-t border-neutral-300 py-8">
                                <span className="font-mono text-xs tracking-[0.16em] text-neutral-500">{String(i + 1).padStart(2, "0")}</span>
                                <h3 className={`mt-6 font-semibold tracking-tight ${s.process.length > 3 ? "text-lg" : "text-2xl"}`}>{step.title}</h3>
                                <p className="mt-3 leading-relaxed text-neutral-600">{step.text}</p>
                            </li>
                        ))}
                    </ol>
                </div>
            </section>

            {/* Internal links */}
            <nav aria-label="Related services and case studies" className="bg-white px-4 py-16">
                <div className="mx-auto max-w-6xl">
                    <h2 className="text-xl font-semibold tracking-tight">Related</h2>
                    <ul className="mt-4 flex flex-col sm:flex-row sm:flex-wrap sm:gap-x-8">
                        {[...related, ...examples, ...guides.filter((g) => g.related.href === `/services/${s.slug}`).map((g) => ({ href: `/guides/${g.slug}`, label: g.title }))].map((l) => (
                            <li key={l.href}>
                                <Link href={l.href} className={`inline-flex min-h-[44px] items-center font-medium underline underline-offset-4 ${focus}`}>
                                    {l.label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>
            </nav>

            {s.cta && (
                <section id="enquiry" aria-labelledby="enquiry-title" className="scroll-mt-20 border-t border-neutral-200 bg-stone-50 px-4 py-20 md:py-24">
                    <div className="mx-auto max-w-3xl">
                        <h2 id="enquiry-title" className="text-3xl font-semibold tracking-tight">{s.cta}</h2>
                        <p className="mt-4 leading-relaxed text-neutral-600">Describe it in your own words. We’ll reply by email and say plainly whether we can help.</p>
                        <div className="mt-8 rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm sm:p-8">
                            <AppRescueForm />
                        </div>
                    </div>
                </section>
            )}

            {/* Closing CTA */}
            <section className="bg-neutral-950 px-4 py-24 text-white md:py-32">
                <div className="mx-auto max-w-6xl">
                    <p className="max-w-3xl text-balance text-3xl font-semibold leading-[1.08] tracking-[-0.03em] md:text-5xl">Want this for your project?</p>
                    <div className="mt-10">
                        <Link href="/booking" className={`${btn} !outline-blue-400`}>
                            Book a Call
                        </Link>
                    </div>
                </div>
            </section>
        </main>
    );
}
