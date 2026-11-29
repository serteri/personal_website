'use client'

import { useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Check, X } from 'lucide-react'
import SectionHeader from './SectionHeader'
import Rise from './Rise'
import ScrollTilt from './ScrollTilt'

type Mode = 'template' | 'custom'

const MODES: { id: Mode; label: string }[] = [
    { id: 'template', label: 'Typical Template Site' },
    { id: 'custom', label: 'Altiq Custom Build' },
]

const METRICS: Record<Mode, { label: string; level: number; note: string }[]> = {
    template: [
        { label: 'Load speed', level: 38, note: 'Heavy theme, plugins and sliders' },
        { label: 'Visual hierarchy', level: 42, note: 'Everything competes for attention' },
        { label: 'Conversion flow', level: 30, note: 'Several CTAs, no clear next step' },
    ],
    custom: [
        { label: 'Load speed', level: 92, note: 'Lean build, only what the page needs' },
        { label: 'Visual hierarchy', level: 90, note: 'One message at a time, in order' },
        { label: 'Conversion flow', level: 94, note: 'One primary action, easy to find' },
    ],
}

const POINTS: Record<Mode, string[]> = {
    template: ['Generic layout shared with thousands of sites', 'Cluttered menu, banner sliders, popups', 'Contact form buried below the fold'],
    custom: ['Layout designed around your customers and services', 'Clear headline, proof and a single next step', 'Booking and enquiry forms built into the flow'],
}

function Bar({ w, className = '' }: { w: string; className?: string }) {
    return <span className={`block h-1.5 rounded-full ${className}`} style={{ width: w }} />
}

function TemplateSite() {
    return (
        <div className="space-y-2.5">
            <div className="flex items-center gap-2 rounded-md bg-slate-100 px-2 py-1.5">
                <span className="h-2.5 w-8 rounded bg-slate-400" />
                <span className="ml-auto flex gap-1.5">{Array.from({ length: 7 }).map((_, i) => <span key={i} className="h-1.5 w-5 rounded bg-slate-300" />)}</span>
            </div>
            <div className="relative rounded-md bg-gradient-to-r from-amber-100 to-rose-100 p-3">
                <Bar w="60%" className="bg-slate-500" />
                <div className="mt-2"><Bar w="80%" className="bg-slate-300" /></div>
                <div className="mt-3 flex gap-2">
                    <span className="h-4 w-14 rounded bg-slate-500" />
                    <span className="h-4 w-14 rounded bg-slate-400" />
                    <span className="h-4 w-14 rounded border border-slate-400" />
                </div>
                <span className="absolute bottom-1.5 right-2 flex gap-1">{[0, 1, 2].map((i) => <span key={i} className="h-1 w-1 rounded-full bg-slate-400" />)}</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
                {Array.from({ length: 6 }).map((_, i) => <span key={i} className="h-9 rounded-md bg-slate-100" />)}
            </div>
            <div className="flex items-center justify-between rounded-md border border-dashed border-slate-300 px-2 py-1.5">
                <Bar w="40%" className="bg-slate-300" />
                <span className="rounded bg-rose-200 px-1.5 py-0.5 text-[9px] font-semibold text-rose-700">POPUP</span>
            </div>
        </div>
    )
}

function CustomSite() {
    return (
        <div className="space-y-3.5">
            <div className="flex items-center gap-2 px-1">
                <span className="h-2.5 w-8 rounded bg-slate-900" />
                <span className="ml-auto flex items-center gap-3">
                    {[0, 1, 2].map((i) => <span key={i} className="h-1.5 w-6 rounded bg-slate-300" />)}
                    <span className="h-5 w-14 rounded-full bg-blue-600" />
                </span>
            </div>
            <div className="rounded-xl bg-gradient-to-br from-blue-50 to-indigo-50 p-4">
                <Bar w="70%" className="!h-3 bg-slate-900" />
                <div className="mt-2"><Bar w="45%" className="!h-3 bg-slate-900" /></div>
                <div className="mt-3"><Bar w="85%" className="bg-slate-300" /></div>
                <span className="mt-4 inline-block h-6 w-24 rounded-full bg-blue-600" />
            </div>
            <div className="flex gap-2 px-1">{[0, 1, 2].map((i) => <span key={i} className="h-2 flex-1 rounded-full bg-slate-200" />)}</div>
            <div className="grid grid-cols-3 gap-3">
                {[0, 1, 2].map((i) => (
                    <div key={i} className="rounded-xl border border-slate-200 p-2.5">
                        <span className="block h-4 w-4 rounded bg-blue-100" />
                        <div className="mt-2"><Bar w="75%" className="bg-slate-300" /></div>
                    </div>
                ))}
            </div>
        </div>
    )
}

export default function WebCraftCompare() {
    const [mode, setMode] = useState<Mode>('custom')
    const reduce = useReducedMotion()
    const custom = mode === 'custom'

    return (
        <section id="web-craft" className="relative bg-[#F3F5F9] px-4 py-20 scroll-mt-24">
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                    backgroundImage: "radial-gradient(circle at 1px 1px, rgba(30,64,175,0.16) 1px, transparent 0)",
                    backgroundSize: "22px 22px",
                    WebkitMaskImage: "linear-gradient(to bottom, transparent 0%, black 18%, black 82%, transparent 100%)",
                    maskImage: "linear-gradient(to bottom, transparent 0%, black 18%, black 82%, transparent 100%)",
                }}
            />
            <div className="relative mx-auto max-w-6xl">
                <Rise>
                    <SectionHeader
                        eyebrow="Web design craft"
                        title="What custom web design actually changes"
                        description="Most small-business sites are templates with the logo swapped. Here’s the difference in what visitors experience."
                    />
                </Rise>

                <ScrollTilt from={6}>
                    <Rise>
                    <div className="rounded-3xl border border-slate-200 bg-slate-50/70 p-5 shadow-sm sm:p-8">
                        {/* Toggle */}
                        <div role="tablist" aria-label="Compare site types" className="relative mx-auto flex w-full max-w-md rounded-full bg-slate-200/70 p-1">
                            {MODES.map((m) => (
                                <button
                                    key={m.id}
                                    role="tab"
                                    aria-selected={mode === m.id}
                                    onClick={() => setMode(m.id)}
                                    className={`relative z-10 flex-1 rounded-full px-3 py-2 text-xs font-semibold transition-colors sm:text-sm ${mode === m.id ? 'text-white' : 'text-slate-600 hover:text-slate-900'}`}
                                >
                                    {mode === m.id && (
                                        <motion.span
                                            layoutId={reduce ? undefined : 'craft-pill'}
                                            className={`absolute inset-0 -z-10 rounded-full ${m.id === 'custom' ? 'bg-slate-900' : 'bg-slate-500'}`}
                                            transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                                        />
                                    )}
                                    {m.label}
                                </button>
                            ))}
                        </div>

                        <div className="mt-8 grid items-start gap-8 lg:grid-cols-2">
                            {/* Mini site */}
                            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                                <div className="flex items-center gap-2 border-b border-slate-200 bg-slate-50 px-3 py-2" aria-hidden="true">
                                    <span className="h-2 w-2 rounded-full bg-slate-300" /><span className="h-2 w-2 rounded-full bg-slate-300" /><span className="h-2 w-2 rounded-full bg-slate-300" />
                                    <span className="ml-2 flex-1 rounded-full bg-white px-3 py-0.5 text-[10px] text-slate-400">yourbusiness.com.au</span>
                                </div>
                                <div className="relative h-[17rem] p-4" aria-hidden="true">
                                    <AnimatePresence mode="wait" initial={false}>
                                        <motion.div
                                            key={mode}
                                            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.98 }}
                                            animate={{ opacity: 1, y: 0, scale: 1 }}
                                            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8 }}
                                            transition={{ duration: 0.28, ease: 'easeOut' }}
                                        >
                                            {custom ? <CustomSite /> : <TemplateSite />}
                                        </motion.div>
                                    </AnimatePresence>
                                </div>
                            </div>

                            {/* Metrics + points */}
                            <div>
                                <ul className="space-y-5">
                                    {METRICS[mode].map((m) => (
                                        <li key={m.label}>
                                            <div className="flex items-baseline justify-between gap-3">
                                                <span className="text-sm font-semibold text-slate-900">{m.label}</span>
                                                <span className="text-xs text-slate-500">{m.note}</span>
                                            </div>
                                            <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200">
                                                <motion.div
                                                    className={`h-full rounded-full ${custom ? 'bg-gradient-to-r from-blue-600 to-indigo-500' : 'bg-slate-400'}`}
                                                    animate={{ width: `${m.level}%` }}
                                                    transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 120, damping: 20 }}
                                                />
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                                <ul className="mt-6 space-y-2.5 text-sm text-slate-700">
                                    {POINTS[mode].map((p) => (
                                        <li key={p} className="flex gap-2">
                                            {custom ? <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" /> : <X className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />}
                                            {p}
                                        </li>
                                    ))}
                                </ul>
                                <p className="mt-6 text-xs text-slate-400">Illustrative comparison of typical outcomes, not a benchmark of a specific site.</p>
                            </div>
                        </div>
                    </div>
                    </Rise>
                </ScrollTilt>
            </div>
        </section>
    )
}
