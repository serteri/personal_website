import type { Metadata } from 'next';
import Link from "next/link";

import WhatWeDo from "@/components/WhatWeDo";
import FaqAccordion from "@/components/FaqAccordion";
import CallToAction from "@/components/CallToAction";
import SelectedBuilds from "@/components/SelectedBuilds";
import GoLiveProcess from "@/components/GoLiveProcess";
import StudioPreview from "@/components/StudioPreview";
import CapabilityMarquee from "@/components/CapabilityMarquee";
import FloatingCard from "@/components/FloatingCard";
import Parallax from "@/components/Parallax";
import WebCraftCompare from "@/components/WebCraftCompare";
import Reveal from "@/components/Reveal";

export const metadata: Metadata = {
  alternates: { canonical: '/' },
};


const headline = ["Websites, AI Workflows", "& SaaS Products", "Built to Convert."];

export default function Home() {
  return (
    <div className="bg-white text-slate-900">
      <main>
        {/* Hero */}
        <section className="relative overflow-hidden bg-white">
          {/* Soft top tint + faint dot grid that fades out downwards */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 70% 55% at 50% -10%, rgba(37,99,235,0.10), transparent 70%), radial-gradient(ellipse 40% 40% at 90% 20%, rgba(99,102,241,0.06), transparent 70%)",
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage: "radial-gradient(circle at 1px 1px, rgba(15,23,42,0.10) 1px, transparent 0)",
              backgroundSize: "24px 24px",
              WebkitMaskImage: "linear-gradient(to bottom, black 0%, transparent 80%)",
              maskImage: "linear-gradient(to bottom, black 0%, transparent 80%)",
            }}
          />
          <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-20 md:py-28 lg:grid-cols-[1.15fr_1fr] lg:gap-10">
            <div className="text-center lg:text-left">
              <h1 className="text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl">
                {headline.map((line, i) => (
                  <span key={line} className="block overflow-hidden pb-1">
                    <span
                      className={`reveal-line ${i === headline.length - 1 ? "inline-block bg-gradient-to-r from-blue-700 to-indigo-500 bg-clip-text text-transparent" : "block"}`}
                      style={{ animationDelay: `${i * 120}ms` }}
                    >
                      {line}
                    </span>
                  </span>
                ))}
              </h1>
              <p className="hero-rise mx-auto mt-8 max-w-xl text-lg text-slate-600 md:text-xl lg:mx-0" style={{ animationDelay: "380ms" }}>
                We build MVPs and SaaS products, document and workflow automations, AI-app rescues, and conversion websites that win you customers and take repetitive work off your plate.
              </p>
              <div className="hero-rise mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row lg:justify-start" style={{ animationDelay: "520ms" }}>
                <Link
                  href="/booking"
                  className="group relative inline-flex items-center justify-center overflow-hidden rounded-full bg-slate-900 px-8 py-3.5 text-base font-semibold text-white shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-slate-800 hover:shadow-lg hover:shadow-blue-600/25"
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 -left-full w-1/2 -skew-x-12 bg-white/25 transition-transform duration-700 ease-out group-hover:translate-x-[450%] motion-reduce:hidden"
                  />
                  <span className="relative">Book a Call</span>
                </Link>
                <a
                  href="#products"
                  className="inline-flex items-center justify-center rounded-full border border-slate-200 bg-white px-8 py-3.5 text-base font-semibold text-slate-900 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
                >
                  Explore Our Products
                </a>
              </div>
            </div>
            <div className="relative">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-1/2 h-[125%] w-[125%] -translate-x-1/2 -translate-y-1/2 rounded-full"
                style={{ background: "radial-gradient(closest-side, rgba(59,130,246,0.22), rgba(99,102,241,0.10) 55%, transparent 78%)" }}
              />
              <div className="hero-rise relative" style={{ animationDelay: "300ms" }}>
                <Parallax y={[0, -36]} offset={["start start", "end start"]}>
                  <FloatingCard>
                    <StudioPreview />
                  </FloatingCard>
                </Parallax>
              </div>
            </div>
          </div>
        </section>

        <CapabilityMarquee />

        <WhatWeDo />

        <SelectedBuilds />

        <WebCraftCompare />

        <GoLiveProcess />

        {/* AI Receptionist CTA (live demo lives on its own gated page) */}
        <section className="border-t border-slate-200/70 bg-white px-4 py-20">
          <Reveal className="mx-auto max-w-3xl">
          <div className="rounded-3xl border border-slate-200/80 bg-slate-50 p-10 text-center shadow-sm">
            <p className="text-sm font-semibold text-blue-600">Try Our AI Receptionist</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">Never miss another customer call</h2>
            <p className="mx-auto mt-4 max-w-xl text-lg text-slate-600">
              A 24/7 AI voice and chat receptionist for Brisbane tradies and local clinics. See it in action, then start a 30-day pilot.
            </p>
            <Link
              href="/ai-receptionist"
              className="mt-8 inline-flex items-center justify-center rounded-full bg-slate-900 px-8 py-3.5 text-base font-semibold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
            >
              Explore the AI Receptionist
            </Link>
          </div>
          </Reveal>
        </section>

        {/* Statement */}
        <section className="border-t border-slate-200/70 bg-slate-50/70 px-4 py-20">
          <Reveal className="mx-auto max-w-3xl">
          <div className="space-y-5 text-center">
            <p className="text-2xl font-bold leading-snug tracking-tight md:text-3xl">
              We design for innovative thought leaders in all industries, and we don&apos;t stop at design: we also develop and run our own digital products.
            </p>
            <p className="text-lg text-slate-600">
              Building and operating them ourselves keeps our client work grounded in what actually ships.
            </p>
          </div>
          </Reveal>
        </section>

        <FaqAccordion />
        <CallToAction />
      </main>
    </div>
  );
}
