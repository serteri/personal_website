import type { Metadata } from 'next';
import Link from "next/link";

import SelectedBuilds from "@/components/SelectedBuilds";
import CoreServices from "@/components/CoreServices";
import SimpleProcess from "@/components/SimpleProcess";
import FaqAccordion from "@/components/FaqAccordion";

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

const focusLight = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600";
const focusDark = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-400";

export default function Home() {
  return (
    <div className="overflow-x-clip bg-white text-neutral-950">
      <main>
        {/* 1. Hero: type only. Sits under the light navbar. */}
        <section className="-mt-20 border-b border-neutral-200 bg-white px-4 pt-20">
          <div className="mx-auto flex min-h-[32rem] max-w-6xl flex-col justify-center py-20 md:min-h-[40rem] md:py-28">
            <p className="hero-rise font-mono text-xs uppercase tracking-[0.16em] text-neutral-500">Altiq Design · Brisbane</p>
            <h1 className="hero-rise mt-6 max-w-4xl text-balance text-[2.25rem] font-semibold leading-[1.04] tracking-[-0.035em] text-neutral-950 sm:text-6xl lg:text-7xl" style={{ animationDelay: "60ms" }}>
              Modern Websites &amp; Digital Products Built to Perform.
            </h1>
            <p className="hero-rise mt-6 max-w-xl text-lg leading-relaxed text-neutral-600 md:text-xl" style={{ animationDelay: "140ms" }}>
              Altiq Design builds fast, custom websites, tailored software and AI voice receptionists from Brisbane.
            </p>
            <div className="hero-rise mt-10 flex flex-col gap-3 sm:flex-row sm:items-center" style={{ animationDelay: "220ms" }}>
              <a
                href="#work"
                className={`inline-flex min-h-[48px] items-center justify-center rounded-full bg-blue-600 px-8 py-3 text-base font-medium text-white transition-colors duration-150 hover:bg-blue-700 ${focusLight}`}
              >
                View Selected Work
              </a>
              <Link
                href="/booking"
                className={`inline-flex min-h-[48px] items-center justify-center rounded-full border border-neutral-300 px-8 py-3 text-base font-medium text-neutral-950 transition-colors duration-150 hover:border-neutral-950 ${focusLight}`}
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
        <section id="process" className="bg-white px-4 py-24 scroll-mt-20 md:py-36">
          <SimpleProcess />
          <FaqAccordion />
        </section>

        {/* 5. Final CTA */}
        <section className="bg-neutral-950 px-4 py-24 text-white md:py-36">
          <div className="mx-auto max-w-6xl">
            <h2 className="max-w-3xl text-balance text-4xl font-semibold leading-[1.05] tracking-[-0.03em] sm:text-5xl md:text-6xl">
              Ready for a website that works harder?
            </h2>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-8">
              <Link
                href="/booking"
                className={`inline-flex min-h-[48px] items-center justify-center rounded-full bg-blue-600 px-8 py-3 text-base font-medium text-white transition-colors duration-150 hover:bg-blue-500 ${focusDark}`}
              >
                Book a Call
              </Link>
              <Link
                href="/ai-receptionist"
                className={`group inline-flex min-h-[44px] items-center gap-1.5 text-base font-medium text-neutral-300 transition-colors duration-150 hover:text-white ${focusDark}`}
              >
                Try AI Receptionist Demo
                <span aria-hidden="true" className="transition-transform duration-150 group-hover:translate-x-1 motion-reduce:transition-none">→</span>
              </Link>
            </div>
            <p className="mt-16 border-t border-white/10 pt-6 font-mono text-xs uppercase tracking-[0.16em] text-neutral-400">Based in Brisbane, Australia</p>
          </div>
        </section>
      </main>
    </div>
  );
}
