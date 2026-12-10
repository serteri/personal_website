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
import AiReceptionistSpotlight from "@/components/AiReceptionistSpotlight";
import Parallax from "@/components/Parallax";
import HeroCanvas from "@/components/HeroCanvas";
import ScrollProgress from "@/components/ScrollProgress";
import WebCraftCompare from "@/components/WebCraftCompare";
import Reveal from "@/components/Reveal";

export const metadata: Metadata = {
  alternates: { canonical: '/' },
};


const headline = ["Websites, AI Workflows", "& SaaS Products", "Built to Convert."];

export default function Home() {
  return (
    <div className="overflow-x-clip bg-white text-slate-900">
      <ScrollProgress />
      {/* Without JS, keep scroll-entrance content visible */}
      <noscript><style>{`[data-rise]{opacity:1!important;transform:none!important}`}</style></noscript>
      <main>
        {/* Hero: deep midnight canvas, extends under the (dark glass) navbar */}
        <section className="relative -mt-20 overflow-hidden bg-[#060913] pt-20 text-white">
          {/* Luminous aurora orbs (CSS-only, slow drift) */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="aurora-orb aurora-a -left-[10%] -top-[25%] h-[42rem] w-[42rem]" style={{ background: "radial-gradient(closest-side, rgba(37,99,235,0.60), rgba(37,99,235,0.18) 55%, transparent 75%)" }} />
            <div className="aurora-orb aurora-b -right-[8%] top-[5%] h-[38rem] w-[38rem]" style={{ background: "radial-gradient(closest-side, rgba(99,102,241,0.55), rgba(99,102,241,0.16) 55%, transparent 75%)" }} />
            <div className="aurora-orb aurora-c bottom-[-30%] left-[30%] h-[34rem] w-[34rem]" style={{ background: "radial-gradient(closest-side, rgba(34,211,238,0.34), rgba(34,211,238,0.10) 55%, transparent 75%)" }} />
          </div>
          <HeroCanvas />
          {/* Architectural grid lines + top glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage:
                "linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)",
              backgroundSize: "64px 64px",
              WebkitMaskImage: "linear-gradient(to bottom, black 0%, transparent 85%)",
              maskImage: "linear-gradient(to bottom, black 0%, transparent 85%)",
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 70% 55% at 50% -10%, rgba(37,99,235,0.28), transparent 70%), radial-gradient(ellipse 40% 45% at 88% 25%, rgba(99,102,241,0.18), transparent 70%)",
            }}
          />
          <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-20 md:py-28 lg:grid-cols-[1.15fr_1fr] lg:gap-10">
            <div className="text-center lg:text-left">
              <div className="hero-rise mb-6 flex justify-center lg:justify-start">
                <Link
                  href="/ai-receptionist"
                  className="group inline-flex max-w-full items-center gap-3 rounded-full border border-white/15 bg-white/5 py-1.5 pl-1.5 pr-4 text-left text-xs text-slate-200 backdrop-blur transition-all hover:border-blue-400/50 hover:bg-white/10 sm:text-sm"
                >
                  <span className="flex shrink-0 items-center gap-1.5 rounded-full border border-blue-400/40 bg-blue-500/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-blue-200">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400 motion-reduce:animate-none" aria-hidden="true" />
                    Live demo
                  </span>
                  <span className="min-w-0">
                    24/7 AI Receptionist for Brisbane Tradies &amp; Clinics — Test Sam or Chloe Live{" "}
                    <span aria-hidden="true" className="inline-block transition-transform duration-300 group-hover:translate-x-1">→</span>
                  </span>
                </Link>
              </div>
              <h1 className="text-4xl font-bold leading-[1.05] tracking-tight text-white sm:text-5xl">
                {headline.map((line, i) => (
                  <span key={line} className="block overflow-hidden pb-1">
                    <span
                      className={`reveal-line ${i === headline.length - 1 ? "inline-block bg-gradient-to-r from-slate-100 via-slate-300 to-blue-400 bg-clip-text text-transparent" : "block"}`}
                      style={{ animationDelay: `${i * 120}ms` }}
                    >
                      {line}
                    </span>
                  </span>
                ))}
              </h1>
              <p className="hero-rise mx-auto mt-8 max-w-xl text-lg text-slate-300 md:text-xl lg:mx-0" style={{ animationDelay: "380ms" }}>
                We build MVPs and SaaS products, document and workflow automations, AI-app rescues, and conversion websites that win you customers and take repetitive work off your plate.
              </p>
              <div className="hero-rise mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row lg:justify-start" style={{ animationDelay: "520ms" }}>
                {/* Primary CTA with a continuous gradient border sweep */}
                <span className="relative inline-flex overflow-hidden rounded-full p-[2px]">
                  <span aria-hidden="true" className="beam-spin-sm pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[320%] -translate-x-1/2 -translate-y-1/2" />
                  <Link
                    href="/booking"
                    className="group relative inline-flex items-center justify-center overflow-hidden rounded-full bg-white px-8 py-3.5 text-base font-semibold text-slate-900 transition-all duration-300 hover:bg-slate-100 hover:shadow-lg hover:shadow-blue-500/30"
                  >
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 -left-full w-1/2 -skew-x-12 bg-blue-500/20 transition-transform duration-700 ease-out group-hover:translate-x-[450%] motion-reduce:hidden"
                    />
                    <span className="relative">Book a Call</span>
                  </Link>
                </span>
                <a
                  href="#products"
                  className="inline-flex items-center justify-center rounded-full border border-white/20 bg-white/5 px-8 py-3.5 text-base font-semibold text-white backdrop-blur transition-all hover:-translate-y-0.5 hover:border-white/35 hover:bg-white/10"
                >
                  Explore Our Products
                </a>
              </div>
            </div>
            <div className="hero-rise relative" style={{ animationDelay: "300ms" }}>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-1/2 h-[130%] w-[130%] -translate-x-1/2 -translate-y-1/2 rounded-full"
                style={{ background: "radial-gradient(closest-side, rgba(59,130,246,0.30), rgba(99,102,241,0.12) 55%, transparent 78%)" }}
              />
              <div className="relative">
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

        <AiReceptionistSpotlight />

        <WhatWeDo />

        <WebCraftCompare />

        <SelectedBuilds />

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
        <CallToAction beam />
      </main>
    </div>
  );
}
