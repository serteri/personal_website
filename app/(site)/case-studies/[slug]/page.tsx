import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { caseStudies, getCaseStudy } from "@/lib/caseStudies";
import { services } from "@/lib/services";
import { pageMetadata } from "@/lib/seo";

type Params = Promise<{ slug: string }>;

export function generateStaticParams() {
    return caseStudies.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
    const { slug } = await params;
    const cs = getCaseStudy(slug);
    if (!cs) return {};
    return pageMetadata({ title: `${cs.title} Case Study`, description: cs.summary, path: `/case-studies/${cs.slug}` });
}

const label = "font-mono text-xs uppercase tracking-wider text-muted";

function Row({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <section className="grid grid-cols-1 gap-4 border-b border-line py-8 md:grid-cols-12">
            <h2 className={`md:col-span-3 ${label}`}>{title}</h2>
            <div className="min-w-0 md:col-span-9">{children}</div>
        </section>
    );
}

export default async function CaseStudyPage({ params }: { params: Params }) {
    const { slug } = await params;
    const cs = getCaseStudy(slug);
    if (!cs) notFound();

    return (
        <main className="bg-white text-neutral-900 pt-8 pb-20">
            <div className="mx-auto max-w-4xl px-4 sm:px-6">
                <Link href="/#work" className={`${label} inline-flex min-h-[44px] items-center hover:text-neutral-950`}>
                    ← Back to projects
                </Link>

                <p className={`mt-6 ${label}`}>
                    Company-owned product · built and run by Altiq Design
                    {cs.year ? ` · ${cs.year}` : ""}
                </p>
                <h1 className="mt-2 text-4xl font-extrabold tracking-tight [overflow-wrap:anywhere] sm:text-5xl">{cs.title}</h1>
                <p className="mt-4 text-lg text-muted">{cs.summary}</p>

                <div className="mt-5 flex flex-wrap gap-2">
                    {cs.tags.map((t) => (
                        <span key={t} className="rounded-full border border-neutral-200 bg-stone-50 px-3 py-0.5 font-mono text-xs uppercase tracking-wider text-neutral-700">
                            {t}
                        </span>
                    ))}
                </div>

                <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                    <Link href="/booking" className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-blue-600 px-8 text-base font-semibold text-white shadow-sm hover:bg-blue-700">
                        Book a Call
                    </Link>
                    <a href={cs.liveUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-neutral-300 px-8 text-base font-semibold hover:border-blue-600 hover:text-blue-700">
                        Visit live site ↗
                    </a>
                </div>

                <div className="relative mt-8 aspect-[16/10] w-full overflow-hidden rounded-2xl border border-neutral-200/80 bg-neutral-100 shadow-sm">
                    {cs.coverImage ? (
                        <Image
                            src={cs.coverImage}
                            alt={`${cs.title} website screenshot`}
                            fill
                            className="object-cover object-top"
                            sizes="(max-width: 896px) 100vw, 896px"
                            priority
                        />
                    ) : (
                        <div className="absolute inset-0 flex items-center justify-center">
                            {/* TODO(serter): replace with screenshot from /public/projects/ */}
                            <span className={label}>{cs.title}</span>
                        </div>
                    )}
                </div>

                {cs.disclaimer && (
                    <p className="mt-8 rounded-xl border border-neutral-200/80 bg-stone-50 px-4 py-3 text-sm text-muted">{cs.disclaimer}</p>
                )}

                <div className="mt-12 border-t border-ink/15">
                    <Row title="Problem">
                        <p className="text-lg leading-relaxed">{cs.problem}</p>
                    </Row>
                    <Row title="Solution">
                        <p className="text-lg leading-relaxed">{cs.solution}</p>
                    </Row>
                    <Row title="What it does">
                        <ul className="list-disc space-y-2 pl-5 text-lg">
                            {cs.built.map((b) => (
                                <li key={b}>{b}</li>
                            ))}
                        </ul>
                    </Row>
                    <Row title="Engineering decisions">
                        <dl className="space-y-5">
                            {cs.engineering.map((e) => (
                                <div key={e.title}>
                                    <dt className="text-lg font-semibold">{e.title}</dt>
                                    <dd className="mt-1 leading-relaxed text-neutral-600">{e.text}</dd>
                                </div>
                            ))}
                        </dl>
                    </Row>
                    <Row title="Screenshots">
                        <div className="space-y-8">
                            {cs.screenshots.slice(1).map((shot) => (
                                <figure key={shot.src}>
                                    <Image src={shot.src} alt={shot.alt} width={1280} height={800} sizes="(max-width: 896px) 100vw, 660px" className="h-auto w-full rounded-lg border border-neutral-200" />
                                    <figcaption className="mt-2 text-sm text-muted">{shot.caption}</figcaption>
                                </figure>
                            ))}
                        </div>
                    </Row>
                    {cs.stack.length > 0 && (
                        <Row title="Stack">
                            <div className="flex flex-wrap gap-2">
                                {cs.stack.map((s) => (
                                    <span key={s} className="rounded-full border border-neutral-200 bg-stone-50 px-3 py-1 font-mono text-xs uppercase tracking-wider">
                                        {s}
                                    </span>
                                ))}
                            </div>
                        </Row>
                    )}
                    <Row title="What it means for you">
                        <ul className="list-disc space-y-2 pl-5 text-lg">
                            {cs.demonstrates.map((d) => (
                                <li key={d}>{d}</li>
                            ))}
                        </ul>
                        {cs.metric && (
                            <p className="mt-4 font-semibold">
                                {cs.metric.label}: {cs.metric.value}
                            </p>
                        )}
                    </Row>
                </div>

                <section className="pt-10">
                    <h2 className="text-2xl font-semibold tracking-tight">Want something like this for your business?</h2>
                    <Link href="/booking" className="mt-4 inline-flex min-h-[48px] w-full items-center justify-center rounded-full bg-blue-600 px-8 font-semibold text-white hover:bg-blue-700 sm:w-auto">
                        Book a Call
                    </Link>
                    <ul className="mt-3 flex flex-col sm:flex-row sm:flex-wrap sm:gap-x-8">
                        {services
                            .filter((sv) => sv.caseStudies.includes(cs.slug))
                            .map((sv) => (
                                <li key={sv.slug}>
                                    <Link href={`/services/${sv.slug}`} className="inline-flex min-h-[44px] items-center font-medium underline underline-offset-4">
                                        {sv.title}
                                    </Link>
                                </li>
                            ))}
                        <li>
                            <Link href="/contact" className="inline-flex min-h-[44px] items-center font-medium underline underline-offset-4">
                                Send an enquiry
                            </Link>
                        </li>
                    </ul>
                </section>
            </div>
        </main>
    );
}
