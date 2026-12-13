'use client'

import { useRef, useState } from "react";
import Link from "next/link";
import { motion, useMotionValueEvent, useReducedMotion, useScroll } from "framer-motion";
import SectionHeader from "./SectionHeader";
import Rise from "./Rise";
import CountUp from "./CountUp";
import DrawLine from "./DrawLine";

const steps = [
    {
        n: "01",
        when: "Day 1",
        title: "20-Minute Discovery Call",
        text: "We map out your call flow, Brisbane service suburbs, after-hours rules, or website goals.",
    },
    {
        n: "02",
        when: "Days 2–3",
        title: "Custom Build & Configuration",
        text: "We configure your AI voice agent, call handling rules, and the job summary format sent to your dashboard and email.",
    },
    {
        n: "03",
        when: "Days 4–5",
        title: "Live Testing & Tuning",
        text: "You test the voice agent yourself and we tweak the phrasing. Growth plan: we also connect Google Calendar or Cal.com.",
    },
    {
        n: "04",
        when: "Day 7",
        title: "Go Live & Ongoing Tuning",
        text: "Forward missed or after-hours calls and start capturing jobs, backed by direct Brisbane-based support.",
    },
];

const dot = (on: boolean) => `h-3 w-3 shrink-0 rounded-full transition-colors duration-500 ${on ? "bg-blue-600 ring-4 ring-blue-100" : "bg-slate-300 ring-4 ring-slate-100"}`;

export default function GoLiveProcess() {
    const listRef = useRef<HTMLOListElement>(null);
    const reduce = useReducedMotion();
    // Scroll-linked progress: the line draws from 01 to 04 as the list scrolls through the viewport.
    const { scrollYProgress } = useScroll({ target: listRef, offset: ["start 75%", "end 55%"] });
    const [reached, setReached] = useState(0); // index of the last step the line has reached
    useMotionValueEvent(scrollYProgress, "change", (v) => setReached(Math.min(steps.length - 1, Math.floor(v * (steps.length - 1) + 0.02))));
    const fill = reduce ? 1 : scrollYProgress;
    const isOn = (i: number) => reduce || i <= reached;

    return (
        <section id="process" className="bg-[#F8FAFC] px-4 py-20 scroll-mt-24">
            <div className="mx-auto max-w-6xl">
                <Rise>
                    <SectionHeader eyebrow="How it works" title="AI Receptionist: live in about a week" description="This is the AI receptionist timeline. Website projects run longer, typically 1–2 weeks from kickoff. Calendar sync is a Growth plan feature." />
                </Rise>
                <ol ref={listRef} className="relative grid gap-8 pl-8 md:grid-cols-2 md:pl-0 lg:grid-cols-4 lg:gap-6">
                    {/* Progress line: vertical on mobile, horizontal on desktop */}
                    <div aria-hidden="true" className="absolute bottom-6 left-[5px] top-9 w-px bg-slate-200 md:hidden">
                        <motion.div className="h-full w-full origin-top bg-blue-600" style={{ scaleY: fill }} />
                    </div>
                    <div aria-hidden="true" className="absolute left-1.5 top-1.5 hidden h-px w-[calc(75%+18px)] bg-slate-200 lg:block">
                        <motion.div className="h-0.5 w-full origin-left -translate-y-px bg-blue-600" style={{ scaleX: fill }} />
                    </div>

                    {steps.map((s, i) => (
                        <Rise as="li" key={s.n} delay={i * 0.1} className="relative">
                            <span aria-hidden="true" className={`absolute -left-8 top-9 md:hidden ${dot(isOn(i))}`} />
                            <div className="h-full">
                                <div className={`mb-4 hidden lg:block`} aria-hidden="true">
                                    <span className={`relative z-10 block ${dot(isOn(i))}`} />
                                </div>
                                <div className="flex h-full flex-col rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
                                    <DrawLine delay={0.3 + i * 0.1} className="mb-6" />
                                    <div className="flex items-end justify-between">
                                        <span className="bg-gradient-to-b from-slate-900 to-slate-400 bg-clip-text font-mono text-6xl font-bold leading-none tracking-tighter text-transparent">
                                            <CountUp to={Number(s.n)} pad={2} duration={1.3} />
                                        </span>
                                        <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold uppercase tracking-wider text-blue-700">{s.when}</span>
                                    </div>
                                    <h3 className="mt-6 text-lg font-semibold text-slate-900">{s.title}</h3>
                                    <p className="mt-2 text-sm leading-relaxed text-slate-600">{s.text}</p>
                                </div>
                            </div>
                        </Rise>
                    ))}
                </ol>

                <Rise className="mt-12">
                    <div className="flex flex-col items-center gap-4 text-center">
                        <p className="text-lg font-semibold text-slate-900">Want to hear it before you decide?</p>
                        <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
                            <Link
                                href="/ai-receptionist#demo"
                                className="inline-flex items-center justify-center rounded-full bg-slate-900 px-8 py-3.5 text-base font-semibold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
                            >
                                Try the Live Voice Demo
                            </Link>
                            <Link
                                href="/booking"
                                className="inline-flex items-center justify-center rounded-full border border-slate-200 bg-white px-8 py-3.5 text-base font-semibold text-slate-900 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
                            >
                                Book a 20-min Setup Call
                            </Link>
                        </div>
                        <p className="text-sm text-slate-500">Based in Albion, Brisbane.</p>
                    </div>
                </Rise>
            </div>
        </section>
    );
}
