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
    "A 24/7 AI voice and chat receptionist for Brisbane tradies and local clinics. Keep your number, forward missed calls, get instant job summaries and bookings.",
  alternates: { canonical: "/ai-receptionist" },
};

const steps = [
  { n: "01", title: "Keep your existing business number", text: "No new number, no new phone. Your customers keep calling the number they already know." },
  { n: "02", title: "Forward missed/after-hours calls in 10 seconds", text: "Switch on call forwarding from your phone settings. Calls you can't pick up go to your AI receptionist." },
  { n: "03", title: "Get instant job summaries & bookings", text: "Each call becomes a short summary with urgency, issue and suburb, plus a booking request, sent to you straight away." },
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
      "Google Calendar / Cal.com booking sync",
      {
        text: "Custom suburb & call routing rules",
        note: "Define your exact Brisbane service suburbs (politely declining out-of-area jobs) and set rules for emergencies vs. quotes—like transferring urgent calls to your mobile while logging routine enquiries.",
      },
      "$0.50/min overage",
    ],
  },
];

const btnLight =
  "inline-flex items-center justify-center rounded-full bg-white px-8 py-3.5 text-base font-semibold text-slate-900 shadow-sm transition-all hover:-translate-y-0.5 hover:bg-slate-100 hover:shadow-lg hover:shadow-blue-500/25";
const btnGlass =
  "inline-flex items-center justify-center rounded-full border border-white/20 bg-white/5 px-8 py-3.5 text-base font-semibold text-white backdrop-blur transition-all hover:-translate-y-0.5 hover:border-white/35 hover:bg-white/10";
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
        {/* Hero (extends under the dark glass navbar) */}
        <section className="relative -mt-20 overflow-hidden bg-[#060913] pt-20">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="aurora-orb aurora-a -left-[10%] -top-[30%] h-[38rem] w-[38rem]" style={{ background: "radial-gradient(closest-side, rgba(37,99,235,0.50), rgba(37,99,235,0.14) 55%, transparent 75%)" }} />
            <div className="aurora-orb aurora-b -right-[8%] top-[0%] h-[34rem] w-[34rem]" style={{ background: "radial-gradient(closest-side, rgba(99,102,241,0.45), rgba(99,102,241,0.12) 55%, transparent 75%)" }} />
          </div>
          <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={gridLines} />
          <div className="relative mx-auto max-w-4xl px-4 py-20 text-center md:py-28">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-semibold tracking-wide text-slate-200">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
              For Brisbane Tradies &amp; Clinics
            </span>
            <h1 className="mt-6 text-5xl font-bold leading-[1.05] tracking-tight text-white sm:text-6xl md:text-7xl">
              Never Miss Another Brisbane Job Call
            </h1>
            <p className="hero-rise mx-auto mt-7 max-w-2xl text-lg text-slate-300 md:text-xl" style={{ animationDelay: "250ms" }}>
              24/7 AI Voice &amp; Chat Receptionist. It answers every call, qualifies the job, and books it in while you&apos;re on the tools.
            </p>
            <div className="hero-rise mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row" style={{ animationDelay: "400ms" }}>
              <a href="#demo" className={btnLight}>Test Live Voice Demo</a>
              <PlanCheckoutButton plan="pilot" className={btnGlass}>Start 30-Day Pilot — $99</PlanCheckoutButton>
            </div>
            <ul className="hero-rise mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-slate-400" style={{ animationDelay: "550ms" }}>
              {["$0 setup fee", "Keep your existing number", "Cancel anytime"].map((t) => (
                <li key={t} className="flex items-center gap-2">
                  <span className="text-blue-400" aria-hidden="true">✓</span>
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Live demo console */}
        <ReceptionistDemo defaultTab="voice" />

        {/* What you receive: 3-column architectural bento */}
        <section className="relative bg-[#0B101E] px-4 py-20">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={gridLines} />
          <div className="relative mx-auto max-w-6xl">
            <Rise>
              <SectionHeader
                eyebrow="How It Works"
                title="Live in three simple steps"
                description="Here's what lands on your phone after every call."
                tone="dark"
              />
            </Rise>
            <div className="grid gap-5 lg:grid-cols-[1fr_1fr_1.3fr]">
              {steps.slice(0, 2).map((s, i) => (
                <Rise key={s.n} delay={i * 0.1} className="h-full">
                  <div className={`group relative flex h-full flex-col overflow-hidden p-8 transition-colors duration-300 hover:border-blue-400/40 hover:bg-white/[0.06] ${glassCard}`}>
                    <span className="font-mono text-5xl font-bold tracking-tighter text-white/15 transition-colors group-hover:text-blue-300/40">{s.n}</span>
                    <h3 className="mt-6 text-xl font-semibold text-white">{s.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-300">{s.text}</p>
                    <div className="mt-auto pt-6" aria-hidden="true">
                      {i === 0 ? (
                        <div className="rounded-2xl border border-white/10 bg-[#070B19]/80 p-4 text-xs">
                          <div className="flex items-center justify-between">
                            <span className="text-slate-400">Customers call</span>
                            <span className="font-mono text-slate-200">Your existing number</span>
                          </div>
                          <p className="mt-3 flex items-center gap-2 text-emerald-300"><span>✓</span> Nothing changes for them</p>
                        </div>
                      ) : (
                        <div className="rounded-2xl border border-white/10 bg-[#070B19]/80 p-4 text-xs">
                          <div className="flex items-center gap-2 text-slate-300">
                            <span className="rounded-full bg-white/10 px-2.5 py-1">Missed / after-hours call</span>
                            <span className="h-px flex-1 bg-gradient-to-r from-white/20 to-blue-400/70" />
                            <span className="rounded-full bg-blue-400/15 px-2.5 py-1 text-blue-200">AI answers</span>
                          </div>
                          <p className="mt-3 text-slate-400">Set up from your phone settings in about 10 seconds.</p>
                        </div>
                      )}
                    </div>
                  </div>
                </Rise>
              ))}

              <Rise delay={0.2} className="h-full">
                <div className={`group relative flex h-full flex-col overflow-hidden border-blue-400/25 bg-gradient-to-br from-blue-500/[0.10] to-indigo-500/[0.05] p-8 transition-colors duration-300 hover:border-blue-400/50 ${glassCard}`}>
                  <span className="font-mono text-5xl font-bold tracking-tighter text-white/15 transition-colors group-hover:text-blue-300/40">{steps[2].n}</span>
                  <h3 className="mt-6 text-xl font-semibold text-white">{steps[2].title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">{steps[2].text}</p>

                  {/* Live Job Summary preview */}
                  <figure className="mt-6 rounded-2xl border border-white/10 bg-[#070B19]/90 p-4 shadow-[0_20px_50px_-20px_rgba(59,130,246,0.5)]" aria-label="Example job summary notification">
                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span className="flex items-center gap-2 font-semibold uppercase tracking-wider text-slate-300">
                        <span className="flex h-5 w-5 items-center justify-center rounded-md bg-blue-500 text-[10px] font-bold text-white" aria-hidden="true">A</span>
                        New job summary
                      </span>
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
                    <p className="mt-3 border-t border-white/10 pt-3 font-mono text-[11px] leading-relaxed text-slate-400">
                      URGENT • Burst Pipe • Newstead 4006 • Water isolated: No • Callback: 04XX XXX XXX
                    </p>
                    <figcaption className="mt-2 text-[10px] text-slate-500">Illustrative example</figcaption>
                  </figure>
                </div>
              </Rise>
            </div>

            {/* After-hours positioning */}
            <Rise className="mt-6">
              <div className="rounded-3xl border border-blue-400/20 bg-blue-400/[0.06] p-8 md:p-10">
                <p className="text-sm font-semibold text-blue-300">Already have someone on the phones?</p>
                <h2 className="mt-2 text-2xl font-bold tracking-tight text-white md:text-3xl">Use it for after-hours only. Keep your daytime receptionist.</h2>
                <p className="mt-3 max-w-3xl text-slate-300">
                  If your office team answers the phones during the day, you don&apos;t need to replace anyone. Forward just your{" "}
                  <strong className="text-white">after-hours calls (5 PM–9 AM), weekends and overflow calls</strong> when the line is busy, and Sam catches everything
                  that would have gone to voicemail.
                </p>
              </div>
            </Rise>
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="relative scroll-mt-24 bg-[#070B19] px-4 py-20">
          <div className="relative mx-auto max-w-6xl">
            <Rise>
              <SectionHeader eyebrow="Pricing" title="Start with a 30-day pilot" description="All prices in AUD. Try it on real calls before you commit." tone="dark" />
            </Rise>

            {/* Featured pilot */}
            <Rise>
              <div className="relative overflow-hidden rounded-3xl border border-blue-400/40 bg-gradient-to-br from-blue-500/[0.16] via-[#0B101E] to-indigo-500/[0.10] p-8 shadow-[0_0_90px_-20px_rgba(59,130,246,0.55)] md:p-10">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-10 -top-10 h-56 w-56 opacity-70"
                  style={{
                    backgroundImage: "radial-gradient(circle at 1px 1px, rgba(147,197,253,0.35) 1px, transparent 0)",
                    backgroundSize: "14px 14px",
                    WebkitMaskImage: "radial-gradient(circle at 100% 0%, black, transparent 70%)",
                    maskImage: "radial-gradient(circle at 100% 0%, black, transparent 70%)",
                  }}
                />
                <span className="relative rounded-full border border-blue-300/30 bg-blue-400/15 px-3 py-1 text-xs font-semibold text-blue-100">Most popular way to start</span>
                <div className="relative mt-5 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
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
                  </div>
                  <PlanCheckoutButton plan="pilot" className={btnLight}>Start 30-Day Pilot — $99</PlanCheckoutButton>
                </div>
              </div>
            </Rise>

            <p className="mb-4 mt-12 text-sm font-semibold text-slate-300">After the pilot, keep going on:</p>
            <div className="grid gap-6 md:grid-cols-2">
              {plans.map((p, i) => (
                <Rise key={p.name} delay={i * 0.1} className="h-full">
                  <div className={`flex h-full flex-col p-8 transition-colors duration-300 hover:border-white/25 ${glassCard}`}>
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
                      className="mt-8 inline-flex w-full items-center justify-center rounded-full border border-white/20 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition-all hover:-translate-y-0.5 hover:border-white/40 hover:bg-white/10"
                    >
                      Choose {p.name}
                    </PlanCheckoutButton>
                  </div>
                </Rise>
              ))}
            </div>

            <div className="mt-6 grid gap-6 md:grid-cols-2">
              <Rise className="h-full">
                <div className="flex h-full flex-col rounded-3xl border border-blue-400/25 bg-gradient-to-br from-blue-500/[0.10] to-indigo-500/[0.05] p-8">
                  <span className="w-fit rounded-full border border-blue-300/30 bg-blue-400/15 px-3 py-1 text-xs font-semibold text-blue-100">Bundle</span>
                  <h3 className="mt-4 text-xl font-semibold text-white">Trade Website + AI Receptionist</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">
                    A fast, mobile-first local SEO website for your trade, plus the 24/7 AI voice receptionist and online booking, set up together so
                    your website brings the calls in and Sam catches every one.
                  </p>
                  <ul className="mt-5 flex-1 space-y-2 text-sm text-slate-200">
                    {["Mobile-first local SEO website for your trade", "24/7 AI voice receptionist on your number", "Online booking set up and connected"].map((f) => (
                      <li key={f} className="flex items-start gap-2">
                        <span className="text-blue-400" aria-hidden="true">✓</span>
                        {f}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-5 text-xs text-slate-400">Custom one-off setup plus a simple monthly care plan. Quoted to your business.</p>
                  <Link href="/booking" className={`mt-5 w-full ${btnLight} !px-6 !py-3 !text-sm`}>
                    Book a call about the bundle
                  </Link>
                </div>
              </Rise>

              <Rise delay={0.1} className="h-full">
                <div className={`flex h-full flex-col p-8 ${glassCard}`}>
                  <span className="w-fit rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-slate-200">Optional add-on</span>
                  <h3 className="mt-4 text-xl font-semibold text-white">Automated Quote Follow-Up (Quote Chaser)</h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-300">
                    Quotes go quiet, and jobs slip away. We can set up polite, automated follow-ups for unanswered quotes, for example 2 and 5 days
                    after you send them, so fewer jobs fall through the cracks without you chasing each one by hand.
                  </p>
                  <Link
                    href="/booking"
                    className="mt-5 inline-flex w-full items-center justify-center rounded-full border border-white/20 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition-all hover:-translate-y-0.5 hover:border-white/40 hover:bg-white/10"
                  >
                    Book a call to discuss setup
                  </Link>
                </div>
              </Rise>
            </div>
          </div>
        </section>

        {/* Industry landing pages (internal links) */}
        <section className="relative bg-[#0B101E] px-4 py-20">
          <div className="relative mx-auto max-w-6xl">
            <Rise>
              <SectionHeader
                eyebrow="By industry"
                title="Built for Brisbane trades"
                description="See how the AI receptionist handles the calls your trade actually gets, from after-hours emergencies to quote requests."
                tone="dark"
              />
            </Rise>
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {tradeLandings.map((t, i) => (
                <Rise key={t.slug} delay={i * 0.1} className="h-full">
                  <Link
                    href={`/${t.slug}`}
                    className={`group flex h-full flex-col p-8 transition-all duration-300 hover:-translate-y-1 hover:border-blue-400/50 hover:bg-white/[0.07] hover:shadow-[0_18px_50px_-20px_rgba(59,130,246,0.45)] ${glassCard}`}
                  >
                    <span className="font-mono text-xs tracking-wider text-slate-500">{String(i + 1).padStart(2, "0")}</span>
                    <h3 className="mt-4 text-lg font-semibold text-white">AI receptionist for Brisbane {t.trade}</h3>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-300">{t.scenarios.slice(0, 3).map((x) => x.title).join(", ")} and more.</p>
                    <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-300">
                      See how it works for {t.trade}
                      <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">→</span>
                    </span>
                  </Link>
                </Rise>
              ))}
            </div>
          </div>
        </section>

        {/* Local trust strip + booking CTA */}
        <section className="relative overflow-hidden bg-[#060913] px-4 py-20">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(ellipse 60% 70% at 50% 0%, rgba(37,99,235,0.28), transparent 70%)" }} />
          <Rise className="relative mx-auto max-w-3xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-white md:text-4xl">
              Based in Albion, Brisbane — built and configured locally for your business.
            </h2>
            <ul className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-slate-400">
              {["Brisbane-based support", "Mon–Fri, 09:00–18:00 AEST", "Keep your existing number"].map((t) => (
                <li key={t} className="flex items-center gap-2">
                  <span className="text-blue-400" aria-hidden="true">✓</span>
                  {t}
                </li>
              ))}
            </ul>
            <Link href="/booking" className={`mt-8 ${btnLight}`}>
              Book a Call
            </Link>
          </Rise>
        </section>
      </main>
    </div>
  );
}
