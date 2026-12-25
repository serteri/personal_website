import { pageMetadata } from '@/lib/seo';
import type { Metadata } from 'next';
import Link from "next/link";

import SelectedBuilds from "@/components/SelectedBuilds";
import CoreServices from "@/components/CoreServices";
import SimpleProcess from "@/components/SimpleProcess";
import FaqAccordion from "@/components/FaqAccordion";

export const metadata: Metadata = pageMetadata({
    title: 'Brisbane Web Design, Software & AI Solutions | Altiq Design',
    description:
        'Brisbane web design, custom software, business automation and AI receptionists that help local businesses win more enquiries and cut admin.',
    path: '/',
});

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
            <h1 className="hero-rise mt-6 max-w-4xl text-balance text-[2.25rem] font-semibold leading-[1.04] tracking-[-0.035em] text-neutral-950 sm:text-6xl" style={{ animationDelay: "60ms" }}>
              Web Design, Software &amp; AI Solutions for Brisbane Businesses
            </h1>
            <p className="hero-rise mt-6 max-w-xl text-lg leading-relaxed text-neutral-600 md:text-xl" style={{ animationDelay: "140ms" }}>
              Get more enquiries from your website, stop losing jobs to missed calls, and spend less of your week on manual admin. Designed and built in Albion, Brisbane.
            </p>
            <div className="hero-rise mt-10 flex flex-col gap-3 sm:flex-row sm:items-center" style={{ animationDelay: "220ms" }}>
              <Link
                href="/booking"
                className={`inline-flex min-h-[48px] items-center justify-center rounded-full bg-blue-600 px-8 py-3 text-base font-medium text-white transition-colors duration-150 hover:bg-blue-700 ${focusLight}`}
              >
                Book a Free 20-Minute Call
              </Link>
              <Link
                href="/contact"
                className={`inline-flex min-h-[48px] items-center justify-center rounded-full border border-neutral-300 px-8 py-3 text-base font-medium text-neutral-950 transition-colors duration-150 hover:border-neutral-950 ${focusLight}`}
              >
                Send an Enquiry
              </Link>
              <a href="#work" className={`inline-flex min-h-[44px] items-center justify-center text-base font-medium text-neutral-700 underline underline-offset-4 hover:text-neutral-950 sm:ml-3 ${focusLight}`}>
                See our work
              </a>
            </div>
            <ul aria-label="Services" className="mt-12 flex flex-col border-t border-neutral-200 pt-4 sm:flex-row sm:flex-wrap sm:gap-x-8">
              {[
                ["Web Design & Customer Acquisition", "/services/conversion-websites"],
                ["AI Receptionist & Lead Automation", "/ai-receptionist"],
                ["Custom Software & Business Automation", "/services/mvp-saas-engineering"],
              ].map(([label, href]) => (
                <li key={href}>
                  <Link href={href} className={`inline-flex min-h-[44px] items-center text-sm font-medium text-neutral-600 hover:text-neutral-950 ${focusLight}`}>
                    {label} <span aria-hidden="true" className="ml-1.5">→</span>
                  </Link>
                </li>
              ))}
            </ul>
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
              Tell us what you want your business to do better.
            </h2>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-8">
              <Link
                href="/booking"
                className={`inline-flex min-h-[48px] items-center justify-center rounded-full bg-blue-600 px-8 py-3 text-base font-medium text-white transition-colors duration-150 hover:bg-blue-500 ${focusDark}`}
              >
                Book a Call
              </Link>
              <Link
                href="/contact"
                className={`inline-flex min-h-[44px] items-center text-base font-medium text-neutral-300 transition-colors duration-150 hover:text-white ${focusDark}`}
              >
                Send an enquiry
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
