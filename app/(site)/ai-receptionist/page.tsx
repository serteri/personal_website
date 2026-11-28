import type { Metadata } from "next";
import Link from "next/link";
import ReceptionistDemo from "@/components/ReceptionistDemo";
import SectionHeader from "@/components/SectionHeader";
import PlanCheckoutButton from "@/components/PlanCheckoutButton";
import { tradeLandings } from "@/lib/tradeLandings";

export const metadata: Metadata = {
  title: "AI Voice Receptionist for Brisbane Tradies & Clinics",
  description:
    "A 24/7 AI voice and chat receptionist for Brisbane tradies and local clinics. Keep your number, forward missed calls, get instant job summaries and bookings.",
  alternates: { canonical: "/ai-receptionist" },
};

const steps = [
  { n: "1", title: "Keep your existing business number", text: "No new number, no new phone. Your customers keep calling the number they already know." },
  { n: "2", title: "Forward missed/after-hours calls in 10 seconds", text: "Switch on call forwarding from your phone settings. Calls you can't pick up go to your AI receptionist." },
  { n: "3", title: "Get instant job summaries & bookings", text: "Each call becomes a short summary with urgency, issue and suburb, plus a booking request, sent to you straight away." },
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

export default function AiReceptionistPage() {
  return (
    <div className="bg-white text-slate-900">
      <main>
        {/* Hero */}
        <section className="relative overflow-hidden bg-white">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 70% 60% at 50% -10%, rgba(37,99,235,0.10), transparent 70%), radial-gradient(ellipse 40% 40% at 90% 20%, rgba(99,102,241,0.06), transparent 70%)",
            }}
          />
          <div className="relative mx-auto max-w-4xl px-4 py-24 text-center md:py-32">
            <p className="text-sm font-semibold text-blue-600">For Brisbane tradies &amp; local clinics</p>
            <h1 className="mt-3 text-5xl font-bold leading-[1.05] tracking-tight sm:text-6xl md:text-7xl">Never Miss Another Brisbane Job Call</h1>
            <p className="mx-auto mt-8 max-w-2xl text-lg text-slate-600 md:text-xl">
              24/7 AI Voice &amp; Chat Receptionist. It answers every call, qualifies the job, and books it in while you&apos;re on the tools.
            </p>
            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <a
                href="#demo"
                className="inline-flex items-center justify-center rounded-full bg-slate-900 px-8 py-3.5 text-base font-semibold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
              >
                Test Live Voice Demo
              </a>
              <PlanCheckoutButton
                plan="pilot"
                className="inline-flex items-center justify-center rounded-full border border-slate-200 bg-white px-8 py-3.5 text-base font-semibold text-slate-900 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
              >
                Start 30-Day Pilot
              </PlanCheckoutButton>
            </div>
          </div>
        </section>

        {/* Live demo */}
        <ReceptionistDemo defaultTab="voice" />

        {/* How it works */}
        <section className="bg-slate-50 px-4 py-20">
          <div className="mx-auto max-w-6xl">
            <SectionHeader eyebrow="How It Works" title="Live in three simple steps" />
            <div className="grid gap-6 md:grid-cols-3">
              {steps.map((s) => (
                <div key={s.n} className="rounded-3xl border border-slate-200/80 bg-white p-8 shadow-sm">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900 font-mono text-sm font-bold text-white">{s.n}</span>
                  <h3 className="mt-5 text-lg font-semibold text-slate-900">{s.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{s.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* After-hours positioning */}
        <section className="bg-white px-4 pt-4">
          <div className="mx-auto max-w-6xl">
            <div className="rounded-3xl border border-blue-200 bg-blue-50/60 p-8 md:p-10">
              <p className="text-sm font-semibold text-blue-600">Already have someone on the phones?</p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 md:text-3xl">Use it for after-hours only. Keep your daytime receptionist.</h2>
              <p className="mt-3 max-w-3xl text-slate-600">
                If your office team answers the phones during the day, you don&apos;t need to replace anyone. Forward just your{" "}
                <strong className="text-slate-900">after-hours calls (5 PM–9 AM), weekends and overflow calls</strong> when the line is busy, and Sam catches everything
                that would have gone to voicemail.
              </p>
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="scroll-mt-24 bg-white px-4 py-20">
          <div className="mx-auto max-w-6xl">
            <SectionHeader eyebrow="Pricing" title="Start with a 30-day pilot" description="All prices in AUD. Try it on real calls before you commit." />

            <div className="rounded-3xl border border-slate-900 bg-slate-900 p-8 text-white shadow-sm md:p-10">
              <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold">Most popular way to start</span>
              <div className="mt-5 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
                <div>
                  <h3 className="text-2xl font-semibold">30-Day Brisbane Pilot</h3>
                  <p className="mt-2 text-5xl font-bold tracking-tight">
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
                <PlanCheckoutButton
                  plan="pilot"
                  className="inline-flex items-center justify-center rounded-full bg-white px-8 py-3.5 text-base font-semibold text-slate-900 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
                >
                  Start 30-Day Pilot — $99
                </PlanCheckoutButton>
              </div>
            </div>

            <p className="mb-4 mt-12 text-sm font-semibold text-slate-900">After the pilot, keep going on:</p>
            <div className="grid gap-6 md:grid-cols-2">
              {plans.map((p) => (
                <div key={p.name} className="flex flex-col rounded-3xl border border-slate-200/80 bg-white p-8 shadow-sm">
                  <h3 className="text-lg font-semibold text-slate-900">{p.name}</h3>
                  <p className="mt-2 text-4xl font-bold tracking-tight text-slate-900">
                    {p.price}
                    <span className="text-base font-medium text-slate-500">/mo</span>
                  </p>
                  <ul className="mt-6 flex-1 space-y-3 text-sm text-slate-700">
                    {p.features.map((f) => {
                      const text = typeof f === "string" ? f : f.text;
                      const note = typeof f === "string" ? null : f.note;
                      return (
                        <li key={text} className="flex items-start gap-2">
                          <span className="text-blue-600" aria-hidden="true">✓</span>
                          <span>
                            {text}
                            {note && <span className="mt-0.5 block text-xs leading-relaxed text-slate-500">{note}</span>}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                  <PlanCheckoutButton
                    plan={p.key}
                    className="mt-8 inline-flex w-full items-center justify-center rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
                  >
                    Choose {p.name}
                  </PlanCheckoutButton>
                </div>
              ))}
            </div>

            <div className="mt-6 grid gap-6 md:grid-cols-2">
              <div className="flex flex-col rounded-3xl border border-slate-900 bg-slate-900 p-8 text-white shadow-sm">
                <span className="w-fit rounded-full bg-white/10 px-3 py-1 text-xs font-semibold">Bundle</span>
                <h3 className="mt-4 text-xl font-semibold">Trade Website + AI Receptionist</h3>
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
                <Link
                  href="/booking"
                  className="mt-5 inline-flex w-full items-center justify-center rounded-full bg-white px-6 py-3 text-sm font-semibold text-slate-900 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
                >
                  Book a call about the bundle
                </Link>
              </div>

              <div className="flex flex-col rounded-3xl border border-slate-200/80 bg-white p-8 shadow-sm">
                <span className="w-fit rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">Optional add-on</span>
                <h3 className="mt-4 text-xl font-semibold text-slate-900">Automated Quote Follow-Up (Quote Chaser)</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">
                  Quotes go quiet, and jobs slip away. We can set up polite, automated follow-ups for unanswered quotes, for example 2 and 5 days
                  after you send them, so fewer jobs fall through the cracks without you chasing each one by hand.
                </p>
                <Link
                  href="/booking"
                  className="mt-5 inline-flex w-full items-center justify-center rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
                >
                  Book a call to discuss setup
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Trade landing pages (contextual internal links) */}
        <section className="bg-white px-4 py-20">
          <div className="mx-auto max-w-6xl">
            <SectionHeader
              eyebrow="By trade"
              title="Built for Brisbane trades"
              description="See how the AI receptionist handles the calls your trade actually gets, from after-hours emergencies to quote requests."
            />
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {tradeLandings.map((t) => (
                <Link
                  key={t.slug}
                  href={`/${t.slug}`}
                  className="group rounded-3xl border border-slate-200/80 bg-white p-8 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
                >
                  <h3 className="text-lg font-semibold text-slate-900">AI receptionist for Brisbane {t.trade}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{t.scenarios.slice(0, 3).map((x) => x.title).join(", ")} and more.</p>
                  <span className="mt-4 inline-block text-sm font-semibold text-blue-600 group-hover:underline">See how it works for {t.trade} →</span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="bg-slate-50 px-4 py-20">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">
              Based in Albion, Brisbane — built and configured locally for your business.
            </h2>
            <Link
              href="/booking"
              className="mt-8 inline-flex items-center justify-center rounded-full bg-slate-900 px-8 py-3.5 text-base font-semibold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
            >
              Book a Call
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
