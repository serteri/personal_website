'use client'

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import SectionHeader from "./SectionHeader";
import Rise from "./Rise";
import ScrollTilt from "./ScrollTilt";
import BuildPreview, { type PreviewId } from "./BuildPreviews";

type Build = {
    id: PreviewId;
    name: string;
    tag: string;
    year?: string; // only where it's known
    text: string;
    href: string;
    linkLabel: string;
    external: boolean;
    caseStudy?: string; // slug of /case-studies/[slug]
};

const builds: Build[] = [
    {
        id: "voice",
        name: "Altiq AI Voice Receptionist",
        tag: "AI Voice",
        year: "2026",
        text: "Tradies miss jobs while they’re on the tools. A 24/7 voice agent answers, triages urgent jobs, captures the caller\u2019s details, and emails you an instant job summary. Calendar booking sync is available on the Growth plan.",
        href: "/ai-receptionist",
        linkLabel: "See how it works",
        external: false,
    },
    {
        id: "flight",
        name: "FlightAgent",
        tag: "SaaS · Aviation Monitoring",
        text: "Flight disruption means confusing paperwork. Automated flight tracking, disruption alerts and EU261 compensation guidance in one place.",
        href: "https://flightagent.io",
        linkLabel: "flightagent.io",
        external: true,
        caseStudy: "flightagent",
    },
    {
        id: "shield",
        name: "ProviderShield",
        tag: "Compliance SaaS · Australia",
        text: "Documentation gaps cost Australian service providers time and compliance risk. It reviews participant documentation and flags missing details and inconsistencies early.",
        href: "https://providershield.com.au",
        linkLabel: "providershield.com.au",
        external: true,
        caseStudy: "provider-shield",
    },
    {
        id: "visa",
        name: "LogiVisa",
        tag: "Immigration Web App · Australia",
        text: "Australian visa information is spread across many sources. Occupation and ANZSCO search, points calculation and visa comparison, plus a guided readiness assessment.",
        href: "https://logivisa.com",
        linkLabel: "logivisa.com",
        external: true,
        caseStudy: "logivisa",
    },
];

const linkBase = "inline-flex items-center gap-1.5 text-sm font-semibold text-white underline-offset-4 hover:text-blue-300 hover:underline";

function ProjectLink({ b, className = linkBase }: { b: Build; className?: string }) {
    const arrow = <span aria-hidden="true" className="transition-transform duration-300 group-hover/link:translate-x-1">→</span>;
    return b.external ? (
        <a href={b.href} target="_blank" rel="noopener noreferrer" className={`group/link ${className}`}>{b.linkLabel} {arrow}</a>
    ) : (
        <Link href={b.href} className={`group/link ${className}`}>{b.linkLabel} {arrow}</Link>
    );
}

export default function SelectedBuilds() {
    const [active, setActive] = useState(0);
    const reduce = useReducedMotion();
    const current = builds[active];

    return (
        <section id="products" className="relative overflow-hidden bg-[#070B19] px-4 py-20 text-white scroll-mt-24">
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-[28rem]"
                style={{ background: "radial-gradient(ellipse 60% 100% at 50% 0%, rgba(59,130,246,0.22), rgba(99,102,241,0.08) 50%, transparent 75%)" }}
            />
            <div className="relative mx-auto max-w-6xl">
                <Rise>
                    <SectionHeader
                        eyebrow="Selected work"
                        title="Selected Software & Web Builds"
                        description="Real production software built and shipped from Brisbane, not mockups."
                        tone="dark"
                    />
                </Rise>

                {/* Desktop: editorial project list + sticky preview stage */}
                <div className="hidden gap-14 lg:grid lg:grid-cols-[1fr_1.05fr]">
                    <ul className="border-t border-white/10">
                        {builds.map((b, i) => {
                            const on = i === active;
                            return (
                                <Rise as="li" key={b.name} delay={i * 0.1} className="border-b border-white/10">
                                    <button
                                        type="button"
                                        onMouseEnter={() => setActive(i)}
                                        onFocus={() => setActive(i)}
                                        onClick={() => setActive(i)}
                                        aria-pressed={on}
                                        className="group relative block w-full py-7 pl-6 pr-2 text-left"
                                    >
                                        {on && (
                                            <motion.span
                                                layoutId={reduce ? undefined : "build-row-highlight"}
                                                aria-hidden="true"
                                                className="absolute inset-y-0 left-0 w-0.5 rounded-full bg-blue-400"
                                                transition={{ type: "spring", stiffness: 400, damping: 34 }}
                                            />
                                        )}
                                        <div className="flex items-baseline justify-between gap-4">
                                            <div className="flex items-baseline gap-4">
                                                <span className={`font-mono text-sm transition-colors ${on ? "text-blue-400" : "text-slate-500"}`}>{String(i + 1).padStart(2, "0")}</span>
                                                <span className={`text-3xl font-bold tracking-tight transition-colors xl:text-4xl ${on ? "text-white" : "text-slate-500 group-hover:text-slate-300"}`}>{b.name}</span>
                                            </div>
                                            <span aria-hidden="true" className={`text-2xl transition-all duration-300 ${on ? "translate-x-0 text-blue-400 opacity-100" : "-translate-x-2 text-slate-500 opacity-0 group-hover:translate-x-0 group-hover:opacity-100"}`}>→</span>
                                        </div>
                                        <div className="mt-3 flex items-center gap-3 pl-9">
                                            <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold tracking-wide text-slate-200">{b.tag}</span>
                                            {b.year && <span className="font-mono text-xs text-slate-400">{b.year}</span>}
                                        </div>
                                        <AnimatePresence initial={false}>
                                            {on && (
                                                <motion.p
                                                    key="desc"
                                                    initial={reduce ? false : { height: 0, opacity: 0 }}
                                                    animate={{ height: "auto", opacity: 1 }}
                                                    exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
                                                    transition={{ duration: 0.3, ease: "easeOut" }}
                                                    className="overflow-hidden pl-9 pr-6 pt-3 text-sm leading-relaxed text-slate-300"
                                                >
                                                    {b.text}
                                                </motion.p>
                                            )}
                                        </AnimatePresence>
                                    </button>
                                </Rise>
                            );
                        })}
                    </ul>

                    <div className="self-start lg:sticky lg:top-28">
                        <ScrollTilt rotateY={-4}>
                            <div className="relative h-[25rem]">
                                <AnimatePresence initial={false}>
                                    <motion.div
                                        key={current.id}
                                        className="absolute inset-0"
                                        initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: 10 }}
                                        animate={{ opacity: 1, scale: 1, y: 0 }}
                                        exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 1.03 }}
                                        transition={{ duration: reduce ? 0.15 : 0.4, ease: [0.16, 1, 0.3, 1] }}
                                    >
                                        <BuildPreview id={current.id} />
                                    </motion.div>
                                </AnimatePresence>
                            </div>
                        </ScrollTilt>
                        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                                <ProjectLink b={current} />
                                {current.caseStudy && (
                                    <Link href={`/case-studies/${current.caseStudy}`} className="text-sm text-slate-400 underline-offset-4 hover:text-white hover:underline">
                                        Case study
                                    </Link>
                                )}
                            </div>
                            <span className="text-xs text-slate-500">Illustrative preview</span>
                        </div>
                    </div>
                </div>

                {/* Mobile / tablet: each project stacked with its compact preview */}
                <div className="space-y-6 lg:hidden">
                    {builds.map((b, i) => (
                        <Rise key={b.name} delay={i * 0.1}>
                            <article className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
                                <div className="flex items-center justify-between gap-3">
                                    <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold tracking-wide text-slate-200">{b.tag}</span>
                                    {b.year && <span className="font-mono text-xs text-slate-400">{b.year}</span>}
                                </div>
                                <h3 className="mt-4 flex items-baseline gap-3 text-2xl font-bold tracking-tight text-white">
                                    <span className="font-mono text-sm text-blue-400">{String(i + 1).padStart(2, "0")}</span>
                                    {b.name}
                                </h3>
                                <p className="mt-3 text-sm leading-relaxed text-slate-300">{b.text}</p>
                                <div className="mt-5 h-[22rem] sm:h-[24rem]">
                                    <BuildPreview id={b.id} />
                                </div>
                                <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
                                    <ProjectLink b={b} />
                                    {b.caseStudy && (
                                        <Link href={`/case-studies/${b.caseStudy}`} className="text-sm text-slate-400 underline-offset-4 hover:text-white hover:underline">
                                            Case study
                                        </Link>
                                    )}
                                </div>
                            </article>
                        </Rise>
                    ))}
                </div>
            </div>
        </section>
    );
}
