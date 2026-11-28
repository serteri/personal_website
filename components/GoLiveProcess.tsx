import Link from "next/link";
import SectionHeader from "./SectionHeader";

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
        <section id="process" className="bg-white px-4 py-20 scroll-mt-24">
            <div className="mx-auto max-w-6xl">
                <SectionHeader eyebrow="How it works" title="From first call to live in 7 days" description="No long project. A short, clear process with a person you can ring." />
                <ol className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                    {steps.map((s) => (
                        <li key={s.n} className="flex flex-col rounded-3xl border border-slate-200 bg-white p-8">
                            <div className="flex items-baseline justify-between border-b border-slate-200 pb-4">
                                <span className="font-mono text-4xl font-bold tracking-tight text-slate-900">{s.n}</span>
                                <span className="text-xs font-semibold uppercase tracking-wider text-blue-600">{s.when}</span>
                            </div>
                            <h3 className="mt-5 text-lg font-semibold text-slate-900">{s.title}</h3>
                            <p className="mt-2 text-sm leading-relaxed text-slate-600">{s.text}</p>
                        </li>
                    ))}
                </ol>

                <div className="mt-12 flex flex-col items-center gap-4 text-center">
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
            </div>
        </section>
    );
}
