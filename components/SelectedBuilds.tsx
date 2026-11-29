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

const linkClass = "inline-flex items-center gap-1.5 text-sm font-semibold text-white underline-offset-4 hover:text-blue-300 hover:underline";

export default function SelectedBuilds() {
    return (
        <section id="products" className="relative overflow-hidden bg-slate-950 px-4 py-20 text-white scroll-mt-24">
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-[28rem]"
                style={{ background: "radial-gradient(ellipse 60% 100% at 50% 0%, rgba(59,130,246,0.22), rgba(99,102,241,0.08) 50%, transparent 75%)" }}
            />
            <div className="relative mx-auto max-w-6xl">
                <Reveal>
                    <SectionHeader
                        eyebrow="Selected work"
                        title="Selected Software & Web Builds"
                        description="Real production software built and shipped from Brisbane, not mockups."
                        tone="dark"
                    />
                </Reveal>
                <div className="grid gap-6 md:grid-cols-2">
                    {builds.map((b, i) => (
                        <Reveal key={b.name} delay={i * 80} className="h-full">
                            <article className="group flex h-full flex-col rounded-3xl border border-white/10 bg-white/5 p-8 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-blue-400/40 hover:bg-white/[0.07] hover:shadow-[0_18px_50px_-20px_rgba(59,130,246,0.45)]">
                                <div className="flex items-center justify-between gap-3">
                                    <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold tracking-wide text-slate-200">{b.tag}</span>
                                    {b.year && <span className="font-mono text-xs text-slate-400">{b.year}</span>}
                                </div>
                                <h3 className="mt-5 text-2xl font-bold tracking-tight text-white">{b.name}</h3>
                                <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-300">{b.text}</p>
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
                                        <Link href={`/case-studies/${b.caseStudy}`} className="text-sm text-slate-400 underline-offset-4 hover:text-white hover:underline">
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
