import Link from "next/link";
import SectionHeader from "./SectionHeader";

type Build = {
    name: string;
    tag: string;
    year?: string; // only where it's known
    text: string;
    href: string;
    linkLabel: string;
    external: boolean;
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
    },
    {
        name: "ProviderShield",
        tag: "Compliance SaaS · Australia",
        text: "Documentation gaps cost Australian service providers time and compliance risk. It reviews participant documentation and flags missing details and inconsistencies early.",
        href: "https://providershield.com.au",
        linkLabel: "providershield.com.au",
        external: true,
    },
    {
        name: "PylonChat",
        tag: "B2B AI Chatbot SaaS",
        text: "Website enquiries go cold without a fast reply. A multilingual chatbot qualifies leads and passes them to your CRM through webhook integrations.",
        href: "https://pylonchat.com",
        linkLabel: "pylonchat.com",
        external: true,
    },
];

const cardClass =
    "group flex h-full flex-col rounded-3xl border border-slate-200 bg-white p-8 transition-all hover:-translate-y-0.5 hover:border-slate-900 hover:shadow-md";

export default function SelectedBuilds() {
    return (
        <section id="selected-builds" className="bg-slate-50 px-4 py-20 scroll-mt-24">
            <div className="mx-auto max-w-6xl">
                <SectionHeader
                    eyebrow="Selected work"
                    title="Selected Software & Web Builds"
                    description="Real production software built and shipped from Brisbane, not mockups."
                />
                <div className="grid gap-6 md:grid-cols-2">
                    {builds.map((b) => (
                        <article key={b.name} className={cardClass}>
                            <div className="flex items-center justify-between gap-3">
                                <span className="rounded-full border border-slate-200 px-3 py-1 text-xs font-semibold tracking-wide text-slate-700">{b.tag}</span>
                                {b.year && <span className="font-mono text-xs text-slate-500">{b.year}</span>}
                            </div>
                            <h3 className="mt-5 text-2xl font-bold tracking-tight text-slate-900">{b.name}</h3>
                            <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-600">{b.text}</p>
                            {b.external ? (
                                <a
                                    href={b.href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="mt-6 text-sm font-semibold text-slate-900 underline-offset-4 group-hover:text-blue-600 group-hover:underline"
                                >
                                    {b.linkLabel} <span aria-hidden="true">↗</span>
                                </a>
                            ) : (
                                <Link href={b.href} className="mt-6 text-sm font-semibold text-slate-900 underline-offset-4 group-hover:text-blue-600 group-hover:underline">
                                    {b.linkLabel} <span aria-hidden="true">→</span>
                                </Link>
                            )}
                        </article>
                    ))}
                </div>
            </div>
        </section>
    );
}
