import type { Metadata } from 'next';
import Link from "next/link";

import SelectedBuilds from "@/components/SelectedBuilds";
import CoreServices from "@/components/CoreServices";
import SimpleProcess from "@/components/SimpleProcess";
import FaqAccordion from "@/components/FaqAccordion";
import ScrollProgress from "@/components/ScrollProgress";

const title = "Altiq Design | Web Design, Software & AI — Brisbane";
const description =
  "Brisbane studio building fast custom websites, tailored web apps and 24/7 AI voice receptionists for local service businesses. See our work or book a call.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: '/' },
  // Page-level openGraph/twitter replace the layout's objects wholesale, so repeat the shared fields
  openGraph: { title, description, url: '/', siteName: 'Altiq Design', locale: 'en_AU', type: 'website' },
  twitter: { card: 'summary_large_image', title, description },
};

export default function Home() {
  return (
    <div className="overflow-x-clip bg-white text-slate-900">
      <ScrollProgress />
      {/* Without JS, keep scroll-entrance content visible */}
      <noscript><style>{`[data-rise]{opacity:1!important;transform:none!important}`}</style></noscript>
      <main>
        {/* 1. Hero: web design first. Dark canvas extends under the (dark glass) navbar. */}
        <section className="relative -mt-20 overflow-hidden bg-[#060913] px-4 pt-20 text-white">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 70% 55% at 50% -10%, rgba(37,99,235,0.32), transparent 70%), radial-gradient(ellipse 40% 45% at 90% 30%, rgba(99,102,241,0.14), transparent 70%)",
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage:
                "linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)",
              backgroundSize: "64px 64px",
              WebkitMaskImage: "linear-gradient(to bottom, black 0%, transparent 80%)",
              maskImage: "linear-gradient(to bottom, black 0%, transparent 80%)",
            }}
          />
          <div className="relative mx-auto flex min-h-[34rem] max-w-4xl flex-col items-center justify-center py-24 text-center md:min-h-[40rem] md:py-32">
            <h1 className="hero-rise text-balance text-[2.15rem] font-bold leading-[1.1] tracking-tight text-white sm:text-5xl md:text-6xl">
              Modern Websites &amp; Digital Products Built to Perform.
            </h1>
            <p className="hero-rise mx-auto mt-6 max-w-xl text-lg text-slate-300 md:text-xl" style={{ animationDelay: "120ms" }}>
              Altiq Design builds fast, custom websites, tailored software and AI voice receptionists from Brisbane.
            </p>
            <div className="hero-rise mt-10 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row sm:gap-4" style={{ animationDelay: "240ms" }}>
              <a
                href="#work"
                className="inline-flex w-full items-center justify-center rounded-full bg-white px-8 py-3.5 text-base font-semibold text-slate-900 transition-all hover:bg-slate-100 hover:shadow-lg hover:shadow-blue-500/25 sm:w-auto"
              >
                View Selected Work
              </a>
              <Link
                href="/booking"
                className="inline-flex w-full items-center justify-center rounded-full px-8 py-3.5 text-base font-medium text-slate-300 transition-colors hover:text-white sm:w-auto"
              >
                Book a Call
              </Link>
            </div>
          </div>
        </section>

        {/* 2. Selected work */}
        <SelectedBuilds />

        {/* 3. Core services */}
        <CoreServices />

        {/* 4. Process + FAQ */}
        <section id="process" className="bg-white px-4 py-24 scroll-mt-20 md:py-32">
          <SimpleProcess />
          <FaqAccordion />
        </section>

        {/* 5. Final CTA */}
        <section className="relative overflow-hidden bg-[#060913] px-4 py-24 text-center text-white md:py-32">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{ background: "radial-gradient(ellipse 60% 70% at 50% 0%, rgba(37,99,235,0.30), transparent 70%)" }}
          />
          <div className="relative mx-auto max-w-2xl">
            <h2 className="text-balance text-3xl font-bold tracking-tight md:text-5xl">Ready for a website that works harder?</h2>
            <div className="mt-10 flex flex-col items-center gap-5">
              <Link
                href="/booking"
                className="inline-flex w-full items-center justify-center rounded-full bg-white px-8 py-3.5 text-base font-semibold text-slate-900 transition-all hover:bg-slate-100 hover:shadow-lg hover:shadow-blue-500/25 sm:w-auto"
              >
                Book a Call
              </Link>
              <Link href="/ai-receptionist" className="inline-flex min-h-[44px] items-center text-sm font-medium text-slate-300 underline-offset-4 hover:text-white hover:underline">
                Try AI Receptionist Demo →
              </Link>
            </div>
            <p className="mt-10 text-sm text-slate-500">Based in Brisbane, Australia</p>
          </div>
        </section>
      </main>
    </div>
  );
}
