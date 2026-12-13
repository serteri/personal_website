import type { Metadata } from "next";
import Link from "next/link";
import ReceptionistDemo from "@/components/ReceptionistDemo";
import SectionHeader from "@/components/SectionHeader";
import PlanCheckoutButton from "@/components/PlanCheckoutButton";
import Rise from "@/components/Rise";
import { tradeLandings } from "@/lib/tradeLandings";

export const metadata: Metadata = {
  title: "AI Voice Receptionist for Brisbane Tradies & Clinics",
  description:
    "A 24/7 AI voice and chat receptionist for Brisbane tradies and clinics. Keep your number, forward missed calls, get instant job summaries. From $99 AUD.",
  alternates: { canonical: "/ai-receptionist" },
};

const steps = [
  { n: "01", title: "Keep your existing business number", text: "No new number, no new phone. Your customers keep calling the number they already know." },
  { n: "02", title: "Forward missed and after-hours calls", text: "Switch on call forwarding from your phone settings in about 10 seconds. Calls you can't pick up go to your AI receptionist." },
  {
    n: "03",
    title: "Get an instant job summary",
    text: "Each call becomes a short summary with urgency, issue, suburb and callback number, sent to your dashboard and email straight away. Growth plan: callers can also be booked into your Google Calendar or Cal.com.",
  },
];

const pilotFeatures = ["$0 setup fee", "100 AI voice minutes", "24/7 Web Chat included", "Instant job summaries", "Cancel anytime"];

type PlanFeature = string | { text: string; note: string };

const plans: { key: "starter" | "growth"; name: string; price: string; features: PlanFeature[] }[] = [
  {
    key: "starter",
    name: "Starter",
    price: "$149",
    features: [
      "$0 setup fee",
      "150 AI voice minutes / month",
      "24/7 Web Chat included",
      {
        text: "Instant job summaries",
        note: "Right after each call, get a clean email summary with the caller's name, phone number, suburb, job details, and urgency—no listening to voicemails.",
      },
      "$0.60/min overage",
    ],
  },
  {
    key: "growth",
    name: "Growth",
    price: "$249",
    features: [
      "Everything in Starter, plus:",
      "400 AI voice minutes / month",
      "Google Calendar / Cal.com booking sync (Growth plan only)",
      {
        text: "Custom suburb & call routing rules (Growth plan only)",
        note: "Define your exact Brisbane service suburbs (politely declining out-of-area jobs) and set rules for emergencies vs. quotes—like transferring urgent calls to your mobile while logging routine enquiries.",
      },
      "$0.50/min overage",
    ],
  },
];

const btnLight =
  "inline-flex min-h-[48px] items-center justify-center rounded-full bg-white px-8 py-3.5 text-base font-semibold text-slate-900 shadow-sm transition-all hover:-translate-y-0.5 hover:bg-slate-100 hover:shadow-lg hover:shadow-blue-500/25";
const glassCard = "rounded-3xl border border-white/10 bg-white/[0.04] backdrop-blur-sm";

const gridLines = {
  backgroundImage: "linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)",
  backgroundSize: "64px 64px",
  WebkitMaskImage: "linear-gradient(to bottom, black 0%, transparent 85%)",
  maskImage: "linear-gradient(to bottom, black 0%, transparent 85%)",
} as const;

export default function AiReceptionistPage() {
  return (
    <div className="overflow-x-clip bg-[#060913] text-slate-100">
      {/* Without JS, keep scroll-entrance content visible */}
      <noscript><style>{`[data-rise]{opacity:1!important;transform:none!important}`}</style></noscript>
      <main>
        {/* 1. Hero (extends under the dark glass navbar) */}
        <section className="relative -mt-20 overflow-hidden bg-[#060913] pt-20">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="aurora-orb aurora-a -left-[10%] -top-[30%] h-[38rem] w-[38rem]" style={{ background: "radial-gradient(closest-side, rgba(37,99,235,0.50), rgba(37,99,235,0.14) 55%, transparent 75%)" }} />
            <div className="aurora-orb aurora-b -right-[8%] top-[0%] h-[34rem] w-[34rem]" style={{ background: "radial-gradient(closest-side, rgba(99,102,241,0.45), rgba(99,102,241,0.12) 55%, transparent 75%)" }} />
          </div>
          <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={gridLines} />
          <div className="relative mx-auto max-w-4xl px-4 py-20 text-center md:py-28">
            <h1 className="text-balance text-4xl font-bold leading-[1.1] tracking-tight text-white sm:text-6xl md:text-7xl">
              Never Miss Another Brisbane Job Call
            </h1>
            <p className="hero-rise mx-auto mt-6 max-w-2xl text-lg text-slate-300 md:text-xl" style={{ animationDelay: "200ms" }}>
              A 24/7 AI voice and chat receptionist. It answers every call, captures the job details and sends you an instant summary while you&apos;re on the tools.
            </p>
            <div className="hero-rise mt-9 flex flex-col items-center justify-center gap-2 sm:gap-3" style={{ animationDelay: "350ms" }}>
              <a href="#demo" className={`${btnLight} w-full sm:w-auto`}>Try the live demo</a>
              <a href="#pricing" className="inline-flex min-h-[44px] items-center text-sm font-medium text-slate-300 underline-offset-4 hover:text-white hover:underline">
                Or start the 30-day pilot, $99 AUD →
              </a>
            </div>
            <ul className="hero-rise mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-slate-400" style={{ animationDelay: "500ms" }}>
              {["$0 setup fee", "Keep your existing number", "Cancel anytime"].map((t) => (
                <li key={t} className="flex items-center gap-2">
                  <span className="text-blue-400" aria-hidden="true">✓</span>
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* 2. Live demo console */}
        <ReceptionistDemo defaultTab="voice" />

        {/* 3. How it works */}
        <section className="relative bg-[#0B101E] px-4 py-24 md:py-28">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={gridLines} />
          <div className="relative mx-auto max-w-6xl">
            <Rise>
              <SectionHeader eyebrow="How It Works" title="Live in three simple steps" tone="dark" />
            </Rise>
            <div className="grid gap-5 lg:grid-cols-[1fr_1fr_1.3fr]">
              {steps.map((s, i) => (
                <Rise key={s.n} delay={i * 0.08} className="h-full">
                  <div className={`flex h-full flex-col p-8 ${glassCard} ${i === 2 ? "border-blue-400/25 bg-gradient-to-br from-blue-500/[0.10] to-indigo-500/[0.05]" : ""}`}>
                    <span className="font-mono text-4xl font-bold tracking-tighter text-white/15">{s.n}</span>
                    <h3 className="mt-5 text-xl font-semibold text-white">{s.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-300">{s.text}</p>
                    {i === 2 && (
                      <figure className="mt-6 rounded-2xl border border-white/10 bg-[#070B19]/90 p-4" aria-label="Example job summary">
                        <div className="flex items-center justify-between text-[11px] text-slate-400">
                          <span className="font-semibold uppercase tracking-wider text-slate-300">New job summary</span>
                          <span>just now</span>
                        </div>
                        <p className="mt-3 text-sm font-semibold leading-snug text-white">
                          <span className="mr-1.5 rounded bg-red-500 px-1.5 py-0.5 align-middle text-[10px] font-bold tracking-wide text-white">URGENT</span>
                          Burst Pipe • Newstead 4006
                        </p>
                        <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
                          <div>
                            <dt className="text-slate-500">Water isolated</dt>
                            <dd className="font-medium text-slate-200">No</dd>
                          </div>
                          <div>
                            <dt className="text-slate-500">Callback</dt>
                            <dd className="font-mono font-medium text-slate-200">04XX XXX XXX</dd>
                          </div>
                        </dl>
                        <figcaption className="mt-3 text-[10px] text-slate-500">Illustrative example</figcaption>
                      </figure>
                    )}
                  </div>
                </Rise>
              ))}
            </div>
            <p className="mt-8 max-w-3xl text-slate-300">
              <strong className="text-white">Already have someone on the phones?</strong> Forward only your after-hours calls (5 PM–9 AM), weekends and overflow, and keep your daytime receptionist.
            </p>
          </div>
        </section>

        {/* 4. Pricing */}
        <section id="pricing" className="relative scroll-mt-24 bg-[#070B19] px-4 py-24 md:py-28">
          <div className="relative mx-auto max-w-6xl">
            <Rise>
              <SectionHeader eyebrow="Pricing" title="Start with a 30-day pilot" description="All prices in AUD. Try it on real calls before you commit." tone="dark" />
            </Rise>

            {/* Featured pilot */}
            <Rise>
              <div className="relative overflow-hidden rounded-3xl border border-blue-400/40 bg-gradient-to-br from-blue-500/[0.16] via-[#0B101E] to-indigo-500/[0.10] p-8 md:p-10">
                <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
                  <div>
                    <h3 className="text-2xl font-semibold text-white">30-Day Brisbane Pilot</h3>
                    <p className="mt-2 text-5xl font-bold tracking-tight text-white">
                      $99 <span className="text-lg font-medium text-slate-400">AUD</span>
                    </p>
                    <ul className="mt-6 grid gap-2 text-sm text-slate-200 sm:grid-cols-2">
                      {pilotFeatures.map((f) => (
                        <li key={f} className="flex items-center gap-2">
                          <span className="text-blue-400" aria-hidden="true">✓</span>
                          {f}
                        </li>
                      ))}
                    </ul>
                    <p className="mt-4 text-xs text-slate-400">Calendar booking sync and custom routing rules are Growth plan features, not part of the pilot or Starter.</p>
                  </div>
                  <PlanCheckoutButton plan="pilot" className={`${btnLight} w-full md:w-auto`}>Start 30-Day Pilot — $99</PlanCheckoutButton>
                </div>
              </div>
            </Rise>

            <p className="mb-4 mt-12 text-sm font-semibold text-slate-300">After the pilot, keep going on:</p>
            <div className="grid gap-6 md:grid-cols-2">
              {plans.map((p, i) => (
                <Rise key={p.name} delay={i * 0.08} className="h-full">
                  <div className={`flex h-full flex-col p-8 ${glassCard}`}>
                    <h3 className="text-lg font-semibold text-white">{p.name}</h3>
                    <p className="mt-2 text-4xl font-bold tracking-tight text-white">
                      {p.price}
                      <span className="text-base font-medium text-slate-400">/mo</span>
                    </p>
                    <ul className="mt-6 flex-1 space-y-3 text-sm text-slate-200">
                      {p.features.map((f) => {
                        const text = typeof f === "string" ? f : f.text;
                        const note = typeof f === "string" ? null : f.note;
                        return (
                          <li key={text} className="flex items-start gap-2">
                            <span className="text-blue-400" aria-hidden="true">✓</span>
                            <span>
                              {text}
                              {note && <span className="mt-0.5 block text-xs leading-relaxed text-slate-400">{note}</span>}
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                    <PlanCheckoutButton
                      plan={p.key}
                      className="mt-8 inline-flex min-h-[48px] w-full items-center justify-center rounded-full border border-white/20 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition-all hover:-translate-y-0.5 hover:border-white/40 hover:bg-white/10"
                    >
                      Choose {p.name}
                    </PlanCheckoutButton>
                  </div>
                </Rise>
              ))}
            </div>

            <p className="mt-8 text-sm text-slate-400">
              Also available: a website + AI receptionist bundle and automated quote follow-up.{" "}
              <Link href="/booking" className="inline-flex min-h-[44px] items-center font-semibold text-blue-300 underline-offset-4 hover:underline">
                Book a call to discuss →
              </Link>
            </p>
            <p className="mt-2 text-sm text-slate-400">
              Built for:{" "}
              {tradeLandings.map((t, i) => (
                <span key={t.slug}>
                  {i > 0 && <span aria-hidden="true"> · </span>}
                  <Link href={`/${t.slug}`} className="inline-flex min-h-[44px] items-center font-medium text-slate-200 underline-offset-4 hover:text-white hover:underline">
                    {t.trade.charAt(0).toUpperCase() + t.trade.slice(1)}
                  </Link>
                </span>
              ))}
            </p>
          </div>
        </section>

        {/* 5. Closing: trust + one CTA */}
        <section className="relative overflow-hidden bg-[#060913] px-4 py-24 md:py-28">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(ellipse 60% 70% at 50% 0%, rgba(37,99,235,0.28), transparent 70%)" }} />
          <Rise className="relative mx-auto max-w-3xl text-center">
            <h2 className="text-balance text-3xl font-bold tracking-tight text-white md:text-4xl">Based in Albion, Brisbane. Set up locally for your business.</h2>
            <ul className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-slate-400">
              {["Brisbane-based support", "Mon–Fri, 09:00–18:00 AEST", "Keep your existing number"].map((t) => (
                <li key={t} className="flex items-center gap-2">
                  <span className="text-blue-400" aria-hidden="true">✓</span>
                  {t}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex justify-center">
              <PlanCheckoutButton plan="pilot" className={`${btnLight} w-full sm:w-auto`}>Start 30-Day Pilot — $99</PlanCheckoutButton>
            </div>
          </Rise>
        </section>
      </main>
    </div>
  );
}
