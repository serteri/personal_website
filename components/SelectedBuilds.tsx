import Link from "next/link";
import SectionHeader from "./SectionHeader";
import Reveal from "./Reveal";

type Build = {
    name: string;
    tag: string;
    year?: string; // only where it's known
    text: string;
    href: string;
    linkLabel: string;
    external: boolean;
    caseStudy?: string; // slug of /case-studies/[slug], keeps those pages linked from the homepage
};

const builds: Build[] = [
    {
        name: "Altiq AI Voice Receptionist",
        tag: "AI Voice",
        year: "2026",
        text: "Tradies miss jobs while they’re on the tools. A 24/7 voice agent answers, triages urgent jobs, applies your suburb rules and books into your calendar.",
        href: "/ai-receptionist",
        linkLabel: "See how it works",
        external: false,
    },
    {
        name: "FlightAgent",
        tag: "SaaS · Aviation Monitoring",
        text: "Flight disruption means confusing paperwork. Automated flight tracking, disruption alerts and EU261 compensation guidance in one place.",
        href: "https://flightagent.io",
        linkLabel: "flightagent.io",
        external: true,
        caseStudy: "flightagent",
    },
    {
        name: "ProviderShield",
        tag: "Compliance SaaS · Australia",
        text: "Documentation gaps cost Australian service providers time and compliance risk. It reviews participant documentation and flags missing details and inconsistencies early.",
        href: "https://providershield.com.au",
        linkLabel: "providershield.com.au",
        external: true,
        caseStudy: "provider-shield",
    },
    {
        name: "LogiVisa",
        tag: "Immigration Web App · Australia",
        text: "Australian visa information is spread across many sources. Occupation and ANZSCO search, points calculation and visa comparison, plus a guided readiness assessment.",
        href: "https://logivisa.com",
        linkLabel: "logivisa.com",
        external: true,
        caseStudy: "logivisa",
    },
];

const linkClass = "inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900 underline-offset-4 hover:underline";

export default function SelectedBuilds() {
    return (
        <section id="products" className="border-t border-slate-200/70 bg-white px-4 py-20 scroll-mt-24">
            <div className="mx-auto max-w-6xl">
                <Reveal>
                    <SectionHeader
                        eyebrow="Selected work"
                        title="Selected Software & Web Builds"
                        description="Real production software built and shipped from Brisbane, not mockups."
                    />
                </Reveal>
                <div className="grid gap-6 md:grid-cols-2">
                    {builds.map((b, i) => (
                        <Reveal key={b.name} delay={i * 80} className="h-full">
                            <article className="group flex h-full flex-col rounded-3xl border border-slate-200 bg-white p-8 transition-all duration-300 hover:-translate-y-1 hover:border-slate-300 hover:shadow-lg">
                                <div className="flex items-center justify-between gap-3">
                                    <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold tracking-wide text-slate-700">{b.tag}</span>
                                    {b.year && <span className="font-mono text-xs text-slate-500">{b.year}</span>}
                                </div>
                                <h3 className="mt-5 text-2xl font-bold tracking-tight text-slate-900">{b.name}</h3>
                                <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-600">{b.text}</p>
                                <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2">
                                    {b.external ? (
                                        <a href={b.href} target="_blank" rel="noopener noreferrer" className={linkClass}>
                                            {b.linkLabel}
                                            <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">→</span>
                                        </a>
                                    ) : (
                                        <Link href={b.href} className={linkClass}>
                                            {b.linkLabel}
                                            <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">→</span>
                                        </Link>
                                    )}
                                    {b.caseStudy && (
                                        <Link href={`/case-studies/${b.caseStudy}`} className="text-sm text-slate-500 underline-offset-4 hover:text-slate-900 hover:underline">
                                            Case study
                                        </Link>
                                    )}
                                </div>
                            </article>
                        </Reveal>
                    ))}
                </div>
            </div>
        </section>
    );
}
