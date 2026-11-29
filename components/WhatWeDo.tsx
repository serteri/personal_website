import React from "react";
import Link from "next/link";
import { Globe, LifeBuoy, Rocket, Workflow, type LucideIcon } from "lucide-react";
import SectionHeader from "./SectionHeader";
import Reveal from "./Reveal";
import BentoCard from "./BentoCard";
import ScrollTilt from "./ScrollTilt";
import { services } from "@/lib/services";

// Asymmetric bento layout on desktop (6-col grid: 4+2 / 2+4), stacked on mobile.
const ICONS: Record<string, LucideIcon> = {
    "mvp-saas-engineering": Rocket,
    "document-workflow-automation": Workflow,
    "ai-app-rescue": LifeBuoy,
    "conversion-websites": Globe,
};
const SPANS = ["lg:col-span-4", "lg:col-span-2", "lg:col-span-2", "lg:col-span-4"];

export default function WhatWeDo() {
    return (
        <section id="services" className="relative bg-[#0B101E] py-20 px-4 text-white scroll-mt-24">
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                    backgroundImage: "linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)",
                    backgroundSize: "64px 64px",
                    WebkitMaskImage: "linear-gradient(to bottom, black 0%, transparent 70%)",
                    maskImage: "linear-gradient(to bottom, black 0%, transparent 70%)",
                }}
            />
            <div className="relative mx-auto max-w-6xl">
                <Reveal>
                    <SectionHeader eyebrow="Services" title="What we do" tone="dark" />
                </Reveal>
                <ScrollTilt>
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-6">
                    {services.map(({ slug, number, title, description, scope }, i) => {
                        const Icon = ICONS[slug] ?? Rocket;
                        const wide = SPANS[i % SPANS.length] === "lg:col-span-4";
                        return (
                            <Reveal key={slug} delay={i * 80} className={`h-full ${SPANS[i % SPANS.length]}`}>
                                <BentoCard className="h-full">
                                <Link
                                    href={`/services/${slug}`}
                                    className="group relative flex h-full min-h-[260px] flex-col overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04] p-8 backdrop-blur-md transition-colors duration-300 hover:border-white/20 hover:bg-white/[0.06]"
                                >
                                    {/* Dot-grid corner accent */}
                                    <div
                                        aria-hidden="true"
                                        className="pointer-events-none absolute -right-6 -top-6 h-40 w-40 opacity-70 transition-opacity duration-300 group-hover:opacity-100"
                                        style={{
                                            backgroundImage: "radial-gradient(circle at 1px 1px, rgba(147,197,253,0.30) 1px, transparent 0)",
                                            backgroundSize: "14px 14px",
                                            WebkitMaskImage: "radial-gradient(circle at 100% 0%, black 0%, transparent 70%)",
                                            maskImage: "radial-gradient(circle at 100% 0%, black 0%, transparent 70%)",
                                        }}
                                    />
                                    <div className="relative flex items-start justify-between">
                                        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-600/25 transition-transform duration-300 group-hover:scale-105">
                                            <Icon className="h-6 w-6" aria-hidden="true" />
                                        </span>
                                        <span className="font-mono text-xs text-slate-500">{number}</span>
                                    </div>
                                    <h3 className={`relative mt-8 font-bold tracking-tight text-white ${wide ? "text-2xl md:text-3xl" : "text-2xl"}`}>{title}</h3>
                                    <p className="relative mt-2 max-w-md text-slate-300">{description}</p>
                                    <div className="relative mt-auto flex items-center justify-between gap-3 pt-6">
                                        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 font-mono text-xs uppercase tracking-wider text-slate-200">
                                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
                                            {scope}
                                        </span>
                                        <span className="text-sm font-medium text-slate-400 transition-colors group-hover:text-blue-300">
                                            View details{" "}
                                            <span className="inline-block transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">↗</span>
                                        </span>
                                    </div>
                                </Link>
                                </BentoCard>
                            </Reveal>
                        );
                    })}
                </div>
                </ScrollTilt>
            </div>
        </section>
    );
}
