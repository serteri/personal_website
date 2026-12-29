import { pageMetadata } from '@/lib/seo';
import type { Metadata } from "next";
import Link from "next/link";
import ReceptionistDemo from "@/components/ReceptionistDemo";
import EditorialHeader from "@/components/EditorialHeader";
import PlanCheckoutButton from "@/components/PlanCheckoutButton";
import { tradeLandings } from "@/lib/tradeLandings";
import JobSummaryCard, { type JobSummary } from "@/components/JobSummaryCard";
import TrackServiceView from "@/components/TrackServiceView";
import { SITE, jsonLd } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
    title: 'AI Receptionist Brisbane: Set Up and Managed for You',
    description:
        'A done-for-you AI receptionist for Brisbane tradies and clinics. We set it up and manage it. Keep your number. From $99 AUD.',
    path: '/ai-receptionist',
});

const steps = [
  { n: "01", title: "We set it up for you", text: "You tell us your trade, hours and how you like calls handled. We build your receptionist and test it with you before it goes live." },
  { n: "02", title: "Forward missed and after-hours calls", text: "Keep your existing number. Switch on call forwarding from your phone settings in about 10 seconds." },
  {
    n: "03",
    title: "Get an instant job summary",
    text: "Each call becomes a short summary with urgency, issue, suburb and callback number, sent to your dashboard and email straight away.",
  },
];

const comparison: { point: string; ai: string; human: string }[] = [
  { point: "Availability", ai: "Answers forwarded calls day and night, including weekends.", human: "Depends on the service's staffed hours and your plan with them." },
  { point: "Unusual or emotional calls", ai: "Follows its instructions. It can miss nuance a person would catch.", human: "Better at judgement, reassurance and anything off-script." },
  { point: "Consistency", ai: "Asks the same triage questions on every call.", human: "Varies with the operator and how well they know your trade." },
  { point: "Cost shape", ai: "Monthly plan with a voice-minute allowance and a per-minute overage.", human: "Often priced per call or per minute. Compare quotes." },
  { point: "Best fit", ai: "Missed and after-hours calls where you need the details captured.", human: "Sensitive, complex or high-value calls that need a person." },
];

const useCases: { title: string; text: string; summary: JobSummary }[] = [
  {
    title: "Missed call while you're on a job",
    text: "You can't pick up, so the call forwards. The receptionist takes the job details, and you call back when your hands are free.",
    summary: {
      urgency: "Soon",
      title: "Leaking hot water system • Chermside",
      caller: "Jordan (fictional)",
      fields: [
        { label: "Problem", value: "Water pooling under the tank since this morning" },
        { label: "Hot water now", value: "Still working" },
        { label: "Access", value: "Home after 3pm" },
      ],
      next: "Call back this afternoon to book a visit.",
    },
  },
  {
    title: "After-hours enquiry",
    text: "A caller rings at night. Instead of voicemail, they get a conversation, and you start the day knowing who to ring first.",
    summary: {
      urgency: "Routine",
      title: "Quote request • Wynnum",
      caller: "Priya (fictional)",
      fields: [
        { label: "Job", value: "Two split-system air conditioners, new install" },
        { label: "Property", value: "Owner-occupied townhouse" },
        { label: "Timing", value: "Before the end of the month" },
      ],
      next: "Call in business hours to arrange a site quote.",
    },
  },
];

const inclusions: { row: string; pilot: string; starter: string; growth: string }[] = [
  { row: "Price (AUD)", pilot: "$99 once, 30 days", starter: "$149 a month", growth: "$249 a month" },
  { row: "Voice minutes included", pilot: "100", starter: "150 a month", growth: "400 a month" },
  { row: "When minutes run out", pilot: "Calls stop being answered", starter: "$0.60 per extra minute", growth: "$0.50 per extra minute" },
  { row: "Setup and go-live test call, done by us", pilot: "Included", starter: "Included", growth: "Included" },
  { row: "Calendar booking or call transfer", pilot: "On request, after testing", starter: "On request, after testing", growth: "On request, after testing" },
  { row: "Web chat", pilot: "Included", starter: "Included", growth: "Included" },
  { row: "Job summaries", pilot: "Included", starter: "Included", growth: "Included" },
  { row: "Custom suburb and urgency rules", pilot: "Not included", starter: "Not included", growth: "Included" },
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
      {
        text: "Custom suburb & urgency rules (Growth plan only)",
        note: "We set up the suburbs you service (politely declining out-of-area jobs) and your rules for what counts as urgent, so each summary arrives flagged the way you would sort it.",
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
              A done-for-you AI receptionist, not another app to configure. We set it up, test it with you and adjust it. It answers the calls you forward, takes the job details and sends you a summary while you&apos;re on the tools.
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

        {/* From demo to enquiry */}
        <section aria-label="Next step after the demo" className="border-b border-neutral-200 bg-white px-4 py-12">
          <div className="mx-auto flex max-w-6xl flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <p className="max-w-xl text-lg text-neutral-700">
              <strong className="font-semibold text-neutral-950">Heard enough to picture it on your number?</strong> Tell us your trade and when you miss calls, and we&apos;ll tell you whether it fits.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
              <Link href="/booking" className={`${btnPrimary} ${focusLight}`}>Book a 20-minute call</Link>
              <Link href="/contact" className={`inline-flex min-h-[44px] items-center justify-center font-medium text-neutral-950 underline underline-offset-4 ${focusLight}`}>Send an enquiry</Link>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="bg-stone-50 px-4 py-24 md:py-36">
          <div className="mx-auto max-w-6xl">
            <EditorialHeader index="02" eyebrow="How it works" title="Done for you in three steps" />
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

        {/* Use cases with illustrative summaries */}
        <section className="bg-white px-4 py-24 md:py-32">
          <div className="mx-auto max-w-6xl">
            <EditorialHeader index="03" eyebrow="Use cases" title="Missed calls and after-hours calls" description="The people and jobs below are made up, to show the kind of detail a summary holds." />
            <div className="mt-14 grid gap-x-10 gap-y-12 md:grid-cols-2">
              {useCases.map((u) => (
                <div key={u.title} className="flex flex-col">
                  <h3 className="text-xl font-semibold tracking-tight">{u.title}</h3>
                  <p className="mb-6 mt-3 leading-relaxed text-neutral-600">{u.text}</p>
                  <div className="mt-auto"><JobSummaryCard summary={u.summary} /></div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* AI vs human answering */}
        <section className="bg-stone-50 px-4 py-24 md:py-32">
          <div className="mx-auto max-w-6xl">
            <EditorialHeader index="04" eyebrow="Compare" title="AI receptionist or human answering service?" description="Both stop calls going to voicemail. They are good at different things." />
            <dl className="mt-14 border-b border-neutral-300">
              {comparison.map((c) => (
                <div key={c.point} className="grid gap-3 border-t border-neutral-300 py-6 md:grid-cols-[1fr_2fr_2fr] md:gap-8">
                  <dt className="font-semibold">{c.point}</dt>
                  <dd className="text-neutral-700"><span className="block font-mono text-[11px] uppercase tracking-wider text-neutral-500">AI receptionist</span>{c.ai}</dd>
                  <dd className="text-neutral-700"><span className="block font-mono text-[11px] uppercase tracking-wider text-neutral-500">Human answering service</span>{c.human}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="scroll-mt-20 bg-white px-4 py-24 md:py-36">
          <div className="mx-auto max-w-6xl">
            <EditorialHeader index="05" eyebrow="Pricing" title="Start with a 30-day pilot" description="All prices in AUD. Try it on real calls before you commit." />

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
                  <p className="mt-4 max-w-md text-xs text-neutral-500">Custom suburb and urgency rules are a Growth plan feature, not part of the pilot or Starter.</p>
                  <p className="mt-2 text-sm"><Link href="/guides/ai-receptionist-cost-australia" className="inline-flex min-h-[44px] items-center font-medium underline underline-offset-4">What an AI receptionist costs in Australia</Link></p>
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

            <h3 className="mt-14 text-xl font-semibold tracking-tight">What each option includes</h3>
            <div className="mt-6 space-y-4 md:hidden">
              {(["pilot", "starter", "growth"] as const).map((k) => (
                <div key={k} className="rounded-lg border border-neutral-300 p-5">
                  <h4 className="font-semibold capitalize">{k}</h4>
                  <dl className="mt-3 space-y-2 text-sm">
                    {inclusions.map((r) => (
                      <div key={r.row} className="flex justify-between gap-4 border-t border-neutral-200 pt-2">
                        <dt className="text-neutral-500">{r.row}</dt>
                        <dd className="text-right font-medium">{r[k]}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ))}
            </div>
            <table className="mt-6 hidden w-full text-left text-sm md:table">
              <thead>
                <tr className="border-b border-neutral-950">
                  <th scope="col" className="py-3 pr-4"><span className="sr-only">Inclusion</span></th>
                  <th scope="col" className="py-3 pr-4 font-semibold">30-day pilot</th>
                  <th scope="col" className="py-3 pr-4 font-semibold">Starter</th>
                  <th scope="col" className="py-3 font-semibold">Growth</th>
                </tr>
              </thead>
              <tbody>
                {inclusions.map((r) => (
                  <tr key={r.row} className="border-b border-neutral-200">
                    <th scope="row" className="py-3 pr-4 font-medium text-neutral-500">{r.row}</th>
                    <td className="py-3 pr-4">{r.pilot}</td>
                    <td className="py-3 pr-4">{r.starter}</td>
                    <td className="py-3">{r.growth}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="mt-10 border-t border-neutral-300 pt-6 text-sm text-neutral-600">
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
