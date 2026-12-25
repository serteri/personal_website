import { pageMetadata } from '@/lib/seo';
import type { Metadata } from "next";
import Link from "next/link";
import ReceptionistDemo from "@/components/ReceptionistDemo";
import EditorialHeader from "@/components/EditorialHeader";
import PlanCheckoutButton from "@/components/PlanCheckoutButton";
import { tradeLandings } from "@/lib/tradeLandings";
import TrackServiceView from "@/components/TrackServiceView";
import { SITE, jsonLd } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
    title: 'AI Receptionist Brisbane: 24/7 Call Answering',
    description:
        'A 24/7 AI voice and chat receptionist for Brisbane tradies and clinics. Keep your number and get instant job summaries. From $99 AUD.',
    path: '/ai-receptionist',
});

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

const focusLight = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600";
const focusDark = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-400";
const btnPrimary = "inline-flex min-h-[48px] items-center justify-center rounded-full bg-blue-600 px-8 py-3 text-base font-medium text-white transition-colors duration-150 hover:bg-blue-700";
const btnSecondary = "inline-flex min-h-[48px] w-full items-center justify-center rounded-full border border-neutral-300 px-6 py-3 text-sm font-medium text-neutral-950 transition-colors duration-150 hover:border-neutral-950";

export default function AiReceptionistPage() {
  return (
    <div className="overflow-x-clip bg-white text-neutral-950">
      <main>
        <TrackServiceView service="ai-receptionist" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: jsonLd({
              "@context": "https://schema.org",
              "@type": "Service",
              name: "AI Voice & Receptionist",
              url: `${SITE}/ai-receptionist`,
              areaServed: { "@type": "AdministrativeArea", name: "Brisbane, QLD, Australia" },
              provider: { "@type": "ProfessionalService", name: "Altiq Design", url: SITE },
            }),
          }}
        />
        {/* Hero (sits under the light navbar) */}
        <section className="-mt-20 border-b border-neutral-200 bg-white px-4 pt-20">
          <div className="mx-auto flex min-h-[30rem] max-w-6xl flex-col justify-center py-20 md:min-h-[36rem] md:py-28">
            <p className="hero-rise font-mono text-xs uppercase tracking-[0.16em] text-neutral-500">AI Voice &amp; Receptionist</p>
            <h1 className="hero-rise mt-6 max-w-4xl text-balance text-[2.25rem] font-semibold leading-[1.04] tracking-[-0.035em] text-neutral-950 sm:text-6xl" style={{ animationDelay: "60ms" }}>
              AI Receptionist for Brisbane Businesses
            </h1>
            <p className="hero-rise mt-6 max-w-xl text-lg leading-relaxed text-neutral-600 md:text-xl" style={{ animationDelay: "140ms" }}>
              Never miss another job call. A 24/7 AI voice and chat receptionist answers the calls you forward to it, captures the job details and sends you an instant summary while you&apos;re on the tools.
            </p>
            <div className="hero-rise mt-10 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-8" style={{ animationDelay: "220ms" }}>
              <a href="#demo" className={`${btnPrimary} ${focusLight}`}>Try the live demo</a>
              <a href="#pricing" className={`group inline-flex min-h-[44px] items-center gap-1.5 text-base font-medium text-neutral-700 transition-colors duration-150 hover:text-neutral-950 ${focusLight}`}>
                Or start the 30-day pilot, $99 AUD
                <span aria-hidden="true" className="transition-transform duration-150 group-hover:translate-x-1 motion-reduce:transition-none">→</span>
              </a>
            </div>
            <ul className="hero-rise mt-10 flex flex-wrap gap-x-8 gap-y-2 font-mono text-xs uppercase tracking-[0.12em] text-neutral-500" style={{ animationDelay: "300ms" }}>
              {["$0 setup fee", "Keep your existing number", "Cancel anytime"].map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
        </section>

        {/* Live demo console (ink surface) */}
        <ReceptionistDemo defaultTab="voice" />

        {/* How it works */}
        <section className="bg-stone-50 px-4 py-24 md:py-36">
          <div className="mx-auto max-w-6xl">
            <EditorialHeader index="02" eyebrow="How it works" title="Live in three simple steps" />
            <ol className="mt-14 grid md:mt-20 md:grid-cols-3 md:gap-x-10">
              {steps.map((s, i) => (
                <li key={s.n} className="border-t border-neutral-300 py-8 md:py-10">
                  <span className="font-mono text-xs tracking-[0.16em] text-neutral-500">{s.n}</span>
                  <h3 className="mt-6 text-2xl font-semibold tracking-tight text-neutral-950">{s.title}</h3>
                  <p className="mt-4 leading-relaxed text-neutral-600">{s.text}</p>
                  {i === 2 && (
                    <figure className="mt-8 rounded-lg border border-neutral-300 bg-white p-4" aria-label="Example job summary">
                      <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-wider text-neutral-500">
                        <span>New job summary</span>
                        <span>just now</span>
                      </div>
                      <p className="mt-3 text-sm font-semibold leading-snug text-neutral-950">
                        <span className="mr-1.5 rounded bg-red-600 px-1.5 py-0.5 align-middle text-[10px] font-bold tracking-wide text-white">URGENT</span>
                        Burst Pipe • Newstead 4006
                      </p>
                      <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
                        <div>
                          <dt className="text-neutral-500">Water isolated</dt>
                          <dd className="font-medium text-neutral-950">No</dd>
                        </div>
                        <div>
                          <dt className="text-neutral-500">Callback</dt>
                          <dd className="font-mono font-medium text-neutral-950">04XX XXX XXX</dd>
                        </div>
                      </dl>
                      <figcaption className="mt-3 text-[10px] text-neutral-500">Illustrative example</figcaption>
                    </figure>
                  )}
                </li>
              ))}
            </ol>
            <p className="mt-6 max-w-3xl text-neutral-600">
              <strong className="font-semibold text-neutral-950">Already have someone on the phones?</strong> Forward only your after-hours calls (5 PM–9 AM), weekends and overflow, and keep your daytime receptionist.
            </p>
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="scroll-mt-20 bg-white px-4 py-24 md:py-36">
          <div className="mx-auto max-w-6xl">
            <EditorialHeader index="03" eyebrow="Pricing" title="Start with a 30-day pilot" description="All prices in AUD. Try it on real calls before you commit." />

            {/* Featured pilot */}
            <div className="mt-14 rounded-lg border-2 border-neutral-950 p-8 md:mt-20 md:p-10">
              <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
                <div>
                  <h3 className="text-2xl font-semibold tracking-tight">30-Day Brisbane Pilot</h3>
                  <p className="mt-2 text-5xl font-semibold tracking-tight">
                    $99 <span className="text-lg font-medium text-neutral-500">AUD</span>
                  </p>
                  <ul className="mt-6 grid gap-2 text-sm text-neutral-700 sm:grid-cols-2">
                    {pilotFeatures.map((f) => (
                      <li key={f} className="flex items-center gap-2">
                        <span className="text-neutral-950" aria-hidden="true">✓</span>
                        {f}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-4 max-w-md text-xs text-neutral-500">Calendar booking sync and custom routing rules are Growth plan features, not part of the pilot or Starter.</p>
                </div>
                <PlanCheckoutButton plan="pilot" className={`${btnPrimary} w-full md:w-auto`}>Start 30-Day Pilot — $99</PlanCheckoutButton>
              </div>
            </div>

            <p className="mb-4 mt-14 font-mono text-xs uppercase tracking-[0.16em] text-neutral-500">After the pilot, keep going on</p>
            <div className="grid gap-x-10 md:grid-cols-2">
              {plans.map((p) => (
                <div key={p.name} className="flex flex-col border-t border-neutral-300 py-8 md:py-10">
                  <h3 className="text-lg font-semibold">{p.name}</h3>
                  <p className="mt-2 text-4xl font-semibold tracking-tight">
                    {p.price}
                    <span className="text-base font-medium text-neutral-500">/mo</span>
                  </p>
                  <ul className="mt-6 flex-1 space-y-3 text-sm text-neutral-700">
                    {p.features.map((f) => {
                      const text = typeof f === "string" ? f : f.text;
                      const note = typeof f === "string" ? null : f.note;
                      return (
                        <li key={text} className="flex items-start gap-2">
                          <span className="text-neutral-950" aria-hidden="true">✓</span>
                          <span>
                            {text}
                            {note && <span className="mt-0.5 block text-xs leading-relaxed text-neutral-500">{note}</span>}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                  <PlanCheckoutButton plan={p.key} className={`mt-8 ${btnSecondary}`}>
                    Choose {p.name}
                  </PlanCheckoutButton>
                </div>
              ))}
            </div>

            <div className="mt-6 border-t border-neutral-300 pt-6 text-sm text-neutral-600">
              <p>
                Also available: a website + AI receptionist bundle and automated quote follow-up.{" "}
                <Link href="/booking" className={`inline-flex min-h-[44px] items-center font-medium text-neutral-950 underline underline-offset-4 ${focusLight}`}>
                  Book a call to discuss →
                </Link>
              </p>
              <p className="mt-1">
                Questions first?{" "}
                <Link href="/contact" className={`inline-flex min-h-[44px] items-center font-medium text-neutral-950 underline underline-offset-4 ${focusLight}`}>Send an enquiry</Link>
                {" · "}Related:{" "}
                <Link href="/services/conversion-websites" className={`inline-flex min-h-[44px] items-center font-medium text-neutral-950 underline underline-offset-4 ${focusLight}`}>web design</Link>
                {" · "}
                <Link href="/services/document-workflow-automation" className={`inline-flex min-h-[44px] items-center font-medium text-neutral-950 underline underline-offset-4 ${focusLight}`}>business automation</Link>
              </p>
              <p className="mt-1">
                Built for:{" "}
                {tradeLandings.map((t, i) => (
                  <span key={t.slug}>
                    {i > 0 && <span aria-hidden="true"> · </span>}
                    <Link href={`/${t.slug}`} className={`inline-flex min-h-[44px] items-center font-medium text-neutral-950 underline-offset-4 hover:underline ${focusLight}`}>
                      {t.trade.charAt(0).toUpperCase() + t.trade.slice(1)}
                    </Link>
                  </span>
                ))}
              </p>
            </div>
          </div>
        </section>

        {/* Closing: trust + one CTA */}
        <section className="bg-neutral-950 px-4 py-24 text-white md:py-36">
          <div className="mx-auto max-w-6xl">
            <h2 className="max-w-3xl text-balance text-3xl font-semibold leading-[1.08] tracking-[-0.03em] sm:text-4xl md:text-5xl">
              Based in Albion, Brisbane. Set up locally for your business.
            </h2>
            <ul className="mt-6 flex flex-wrap gap-x-8 gap-y-2 font-mono text-xs uppercase tracking-[0.12em] text-neutral-400">
              {["Brisbane-based support", "Mon–Fri, 09:00–18:00 AEST", "Keep your existing number"].map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
            <div className="mt-10">
              <PlanCheckoutButton plan="pilot" className={`${btnPrimary} w-full sm:w-auto ${focusDark}`}>Start 30-Day Pilot — $99</PlanCheckoutButton>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
