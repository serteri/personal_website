import Link from "next/link";
import SectionHeader from "./SectionHeader";
import Rise from "./Rise";
import BuildPreview, { type PreviewId } from "./BuildPreviews";

type Build = {
    id: PreviewId;
    name: string;
    outcome: string; // one line, no invented metrics
    href: string;
    linkLabel: string;
    external: boolean;
    caseStudy?: string; // slug of /case-studies/[slug]
};

const builds: Build[] = [
    {
        id: "flight",
        name: "FlightAgent",
        outcome: "Flight tracking, disruption alerts and EU261 compensation guidance in one place.",
        href: "https://flightagent.io",
        linkLabel: "Visit flightagent.io",
        external: true,
        caseStudy: "flightagent",
    },
    {
        id: "visa",
        name: "LogiVisa",
        outcome: "Occupation search, points calculation and visa comparison for Australian migration.",
        href: "https://logivisa.com",
        linkLabel: "Visit logivisa.com",
        external: true,
        caseStudy: "logivisa",
    },
    {
        id: "shield",
        name: "ProviderShield",
        outcome: "Reviews participant documentation and flags missing details before they become compliance risk.",
        href: "https://providershield.com.au",
        linkLabel: "Visit providershield.com.au",
        external: true,
        caseStudy: "provider-shield",
    },
    {
        id: "voice",
        name: "Altiq AI Voice Receptionist",
        outcome: "A 24/7 voice agent that answers calls, captures the job and emails you an instant summary.",
        href: "/ai-receptionist",
        linkLabel: "Try the live demo",
        external: false,
    },
];

const link = "inline-flex items-center gap-1.5 text-sm font-semibold text-white underline-offset-4 hover:text-blue-300 hover:underline";

function ProjectLink({ b }: { b: Build }) {
    const arrow = <span aria-hidden="true">→</span>;
    return b.external ? (
        <a href={b.href} target="_blank" rel="noopener noreferrer" className={link}>
            {b.linkLabel} {arrow}
        </a>
    ) : (
        <Link href={b.href} className={link}>
            {b.linkLabel} {arrow}
        </Link>
    );
}

// Selected work: one responsive grid (no duplicated desktop/mobile markup), server-rendered.
export default function SelectedBuilds() {
    return (
        <section id="work" className="relative bg-[#070B19] px-4 py-24 text-white scroll-mt-20 md:py-32">
            <div className="mx-auto max-w-6xl">
                <Rise>
                    <SectionHeader eyebrow="Selected work" title="Built and shipped from Brisbane" description="Live products we designed and built, not templates." tone="dark" />
                </Rise>
                <ul className="grid gap-6 md:grid-cols-2 md:gap-8">
                    {builds.map((b, i) => (
                        <Rise as="li" key={b.name} delay={(i % 2) * 0.08}>
                            <article className="flex h-full flex-col rounded-3xl border border-white/10 bg-white/[0.03] p-4 sm:p-5">
                                <div className="h-[20rem] overflow-hidden rounded-2xl sm:h-[22rem]" aria-hidden="true">
                                    <BuildPreview id={b.id} />
                                </div>
                                <div className="flex flex-1 flex-col px-1 pb-1 pt-6">
                                    <h3 className="text-xl font-bold tracking-tight text-white">{b.name}</h3>
                                    <p className="mt-2 text-slate-300">{b.outcome}</p>
                                    <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-2 pt-5">
                                        <ProjectLink b={b} />
                                        {b.caseStudy && (
                                            <Link href={`/case-studies/${b.caseStudy}`} className="text-sm text-slate-400 underline-offset-4 hover:text-white hover:underline">
                                                Case study
                                            </Link>
                                        )}
                                    </div>
                                </div>
                            </article>
                        </Rise>
                    ))}
                </ul>
                <p className="mt-8 text-xs text-slate-500">Previews are simplified illustrations of each product.</p>
            </div>
        </section>
    );
}
