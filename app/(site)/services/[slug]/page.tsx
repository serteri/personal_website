import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getService, services } from "@/lib/services";

const SITE = "https://www.altiqdesign.com";

type Params = Promise<{ slug: string }>;

export function generateStaticParams() {
    return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
    const { slug } = await params;
    const s = getService(slug);
    if (!s) return {};
    return {
        title: s.title,
        description: s.summary,
        alternates: { canonical: `${SITE}/services/${s.slug}` },
    };
}

const btn =
    "inline-flex w-full min-h-[48px] items-center justify-center rounded-full bg-slate-900 px-8 py-3.5 text-base font-semibold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md sm:w-auto";

export default async function ServicePage({ params }: { params: Params }) {
    const { slug } = await params;
    const s = getService(slug);
    if (!s) notFound();

    const timeline = /\d/.test(s.scope) ? s.scope.toLowerCase() : null;

    return (
        <main className="bg-white text-slate-900">
            {/* 1. Header */}
            <section className="border-b border-slate-200/70 bg-slate-50/70 px-4 py-16 md:py-24">
                <div className="mx-auto max-w-4xl">
                    <Link href="/#services" className="inline-flex min-h-[44px] items-center text-sm font-medium text-slate-500 hover:text-slate-900">
                        ← All services
                    </Link>
                    <h1 className="mt-4 text-balance text-3xl font-bold leading-[1.1] tracking-tight sm:text-5xl">{s.title}</h1>
                    <p className="mt-5 max-w-2xl text-lg text-slate-600">{s.summary}</p>
                    <div className="mt-8">
                        <Link href="/booking" className={btn}>
                            Book a Call
                        </Link>
                    </div>
                    {timeline && <p className="mt-4 text-sm text-slate-500">Typical timeline from kickoff: {timeline}.</p>}
                </div>
            </section>

            {/* 2. What you get */}
            <section className="px-4 py-16 md:py-24">
                <div className="mx-auto grid max-w-4xl gap-10 md:grid-cols-[1fr_1.4fr] md:gap-14">
                    <div>
                        <h2 className="text-2xl font-bold tracking-tight">Good fit if</h2>
                        <ul className="mt-4 space-y-3 text-slate-600">
                            {s.whoFor.map((w) => (
                                <li key={w} className="flex gap-3">
                                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-600" aria-hidden="true" />
                                    {w}
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div>
                        <h2 className="text-2xl font-bold tracking-tight">What you get</h2>
                        <ul className="mt-4 space-y-3 text-slate-700">
                            {s.included.map((item) => (
                                <li key={item} className="flex gap-3">
                                    <span className="text-blue-600" aria-hidden="true">✓</span>
                                    {item}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </section>

            {/* 3. Real examples */}
            {s.relatedProducts && s.relatedProducts.length > 0 && (
                <section className="border-y border-slate-200/70 bg-slate-50/70 px-4 py-16 md:py-24">
                    <div className="mx-auto max-w-5xl">
                        <h2 className="text-2xl font-bold tracking-tight md:text-3xl">Built and shipped by us</h2>
                        <ul className="mt-8 grid gap-6 md:grid-cols-2">
                            {s.relatedProducts.map((prod) => (
                                <li key={prod.name} className="flex flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
                                    {prod.image && (
                                        <div className="relative aspect-[3/2] bg-slate-100">
                                            <Image
                                                src={prod.image}
                                                alt={`${prod.name} website screenshot`}
                                                fill
                                                sizes="(min-width: 1024px) 480px, (min-width: 768px) 45vw, 100vw"
                                                className="object-cover object-top"
                                            />
                                        </div>
                                    )}
                                    <div className="flex flex-1 flex-col p-6">
                                        <h3 className="text-lg font-bold tracking-tight">{prod.name}</h3>
                                        <p className="mt-1 text-slate-600">{prod.benefit}</p>
                                        <a
                                            href={prod.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="mt-auto inline-flex min-h-[44px] items-center pt-3 text-sm font-semibold text-blue-700 hover:underline underline-offset-4"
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

            {/* 4. Process + closing CTA */}
            <section className="px-4 py-16 md:py-24">
                <div className="mx-auto max-w-4xl">
                    <h2 className="text-2xl font-bold tracking-tight md:text-3xl">How it works</h2>
                    <ol className="mt-8 grid gap-4 md:grid-cols-3">
                        {s.process.map((step, i) => (
                            <li key={step.title} className="rounded-2xl border border-slate-200 bg-white p-6">
                                <span className="font-mono text-sm font-semibold text-blue-600">{String(i + 1).padStart(2, "0")}</span>
                                <h3 className="mt-2 text-lg font-bold tracking-tight">{step.title}</h3>
                                <p className="mt-2 text-sm leading-relaxed text-slate-600">{step.text}</p>
                            </li>
                        ))}
                    </ol>
                    <div className="mt-14 rounded-3xl bg-slate-900 p-8 text-center text-white md:p-12">
                        <p className="text-balance text-2xl font-bold tracking-tight md:text-3xl">Want this for your project?</p>
                        <Link
                            href="/booking"
                            className="mt-6 inline-flex w-full min-h-[48px] items-center justify-center rounded-full bg-white px-8 py-3.5 text-base font-semibold text-slate-900 transition-all hover:bg-slate-100 sm:w-auto"
                        >
                            Book a Call
                        </Link>
                    </div>
                </div>
            </section>
        </main>
    );
}
