import Link from "next/link";
import Rise from "./Rise";
import { INDUSTRIES } from "@/lib/voice-demo-industries";

// Flagship product spotlight for the homepage (sits above "What we do").
const bullets = ["Instant pickup, 24/7", "Industry-trained for Plumbing, Dental & HVAC", "30-Day Brisbane Pilot for $99 AUD"];

const personas = [
    { key: "plumbing", tag: "Plumbing" },
    { key: "dental", tag: "Dental" },
    { key: "hvac", tag: "HVAC" },
] as const;

export default function AiReceptionistSpotlight() {
    return (
        <section id="ai-receptionist" className="relative overflow-hidden bg-[#070B19] px-4 py-20 scroll-mt-24">
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{ background: "radial-gradient(ellipse 55% 60% at 80% 40%, rgba(59,130,246,0.18), transparent 70%), radial-gradient(ellipse 40% 50% at 5% 90%, rgba(99,102,241,0.10), transparent 70%)" }}
            />
            <Rise className="relative mx-auto max-w-6xl">
                <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03] p-6 shadow-[0_30px_90px_-40px_rgba(59,130,246,0.5)] backdrop-blur-sm sm:p-10 lg:p-12">
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0"
                        style={{
                            backgroundImage: "linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)",
                            backgroundSize: "48px 48px",
                            WebkitMaskImage: "radial-gradient(ellipse 80% 80% at 100% 0%, black, transparent 70%)",
                            maskImage: "radial-gradient(ellipse 80% 80% at 100% 0%, black, transparent 70%)",
                        }}
                    />
                    <div className="relative grid items-center gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-14">
                        <div>
                            <p className="text-sm font-semibold text-blue-400">Flagship Product • Brisbane Pilot</p>
                            <h2 className="mt-3 text-3xl font-bold leading-[1.1] tracking-tight text-white sm:text-4xl md:text-[2.6rem]">
                                24/7 AI Receptionist That Answers, Triages &amp; Captures Every Job
                            </h2>
                            <ul className="mt-6 space-y-3 text-slate-300">
                                {bullets.map((b) => (
                                    <li key={b} className="flex items-start gap-3">
                                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-blue-400/40 bg-blue-500/10 text-[11px] text-blue-300" aria-hidden="true">✓</span>
                                        {b}
                                    </li>
                                ))}
                            </ul>
                            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                                <Link
                                    href="/ai-receptionist#demo"
                                    className="inline-flex items-center justify-center rounded-full bg-white px-7 py-3.5 text-base font-semibold text-slate-900 shadow-sm transition-all hover:-translate-y-0.5 hover:bg-slate-100 hover:shadow-lg hover:shadow-blue-500/25"
                                >
                                    Try Live Voice Demo
                                </Link>
                                <Link
                                    href="/ai-receptionist#pricing"
                                    className="inline-flex items-center justify-center rounded-full border border-white/20 bg-white/5 px-7 py-3.5 text-base font-semibold text-white backdrop-blur transition-all hover:-translate-y-0.5 hover:border-white/35 hover:bg-white/10"
                                >
                                    See Pilot Pricing
                                </Link>
                            </div>
                        </div>

                        {/* Persona preview: one click straight into the live demo */}
                        <div className="rounded-2xl border border-white/10 bg-[#060913]/80 p-4 shadow-[0_20px_60px_-30px_rgba(59,130,246,0.6)] sm:p-5">
                            <div className="flex items-center justify-between px-1 pb-3">
                                <span className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-slate-400">
                                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
                                    Live personas
                                </span>
                                <span className="text-[11px] text-slate-500">Fictional demo businesses</span>
                            </div>
                            <ul className="space-y-2.5">
                                {personas.map((p) => {
                                    const c = INDUSTRIES[p.key];
                                    return (
                                        <li key={p.key}>
                                            <Link
                                                href={`/ai-receptionist?industry=${p.key}#demo`}
                                                className="group flex items-center gap-4 rounded-xl border border-white/10 bg-white/[0.03] p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-blue-400/50 hover:bg-white/[0.06]"
                                            >
                                                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-indigo-500 text-sm font-bold text-white">{c.agentName[0]}</span>
                                                <span className="min-w-0 flex-1">
                                                    <span className="block text-sm font-semibold text-white">{c.agentName} — {p.tag}</span>
                                                    <span className="block truncate text-xs text-slate-400">{c.fictionalBusiness}</span>
                                                </span>
                                                <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-blue-300">
                                                    Test live
                                                    <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">→</span>
                                                </span>
                                            </Link>
                                        </li>
                                    );
                                })}
                            </ul>
                            <p className="px-1 pt-3 text-[11px] text-slate-500">Pick a persona, then chat or request a live voice demo.</p>
                        </div>
                    </div>
                </div>
            </Rise>
        </section>
    );
}
