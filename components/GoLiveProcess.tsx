import Link from "next/link";
import SectionHeader from "./SectionHeader";
import Reveal from "./Reveal";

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
        text: "We configure your AI voice agent (or custom Next.js site), call routing rules, and job summary format.",
    },
    {
        n: "03",
        when: "Days 4–5",
        title: "Live Testing & Calendar Sync",
        text: "You test the voice agent yourself, tweak the phrasing, and we connect your booking calendar.",
    },
    {
        n: "04",
        when: "Day 7",
        title: "Go Live & Ongoing Tuning",
        text: "Forward missed or after-hours calls and start capturing jobs, backed by direct Brisbane-based support.",
    },
];

export default function GoLiveProcess() {
    return (
        <section id="process" className="border-t border-slate-200/70 bg-slate-50/70 px-4 py-20 scroll-mt-24">
            <div className="mx-auto max-w-6xl">
                <Reveal>
                    <SectionHeader eyebrow="How it works" title="From first call to live in 7 days" description="No long project. A short, clear process with a person you can ring." />
                </Reveal>
                <ol className="grid gap-8 md:grid-cols-2 lg:grid-cols-4 lg:gap-6">
                    {steps.map((s, i) => (
                        <li key={s.n}>
                            <Reveal delay={i * 100} className="h-full">
                                {/* Timeline node + connector (desktop only) */}
                                <div className="mb-4 hidden items-center lg:flex" aria-hidden="true">
                                    <span className="h-3 w-3 shrink-0 rounded-full bg-blue-600 ring-4 ring-blue-100" />
                                    {i < steps.length - 1 && <span className="ml-2 h-px flex-1 bg-gradient-to-r from-slate-300 to-slate-200" />}
                                </div>
                                <div className="flex h-full flex-col rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
                                    <div className="flex items-end justify-between">
                                        <span className="bg-gradient-to-b from-slate-900 to-slate-400 bg-clip-text font-mono text-6xl font-bold leading-none tracking-tighter text-transparent">
                                            {s.n}
                                        </span>
                                        <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold uppercase tracking-wider text-blue-700">{s.when}</span>
                                    </div>
                                    <h3 className="mt-6 text-lg font-semibold text-slate-900">{s.title}</h3>
                                    <p className="mt-2 text-sm leading-relaxed text-slate-600">{s.text}</p>
                                </div>
                            </Reveal>
                        </li>
                    ))}
                </ol>

                <Reveal className="mt-12">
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
                </Reveal>
            </div>
        </section>
    );
}
