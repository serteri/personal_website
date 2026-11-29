'use client'

import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react'
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion'
import CountUp from './CountUp'
import { CalendarCheck, Check, Inbox, Sparkles } from 'lucide-react'

// Hero "Live Studio Preview": dark frosted-glass window with cursor-driven 3D tilt (Framer Motion springs) and
// layered Z-depth, auto-cycling tabs for our three pillars. Pure React + CSS. The values shown are illustrative.

const TABS = ['SaaS & MVPs', 'Web Design', 'AI Workflows'] as const
const CYCLE_MS = 4500
const HOLD_MS = 10000 // after a click, stay put this long

const BARS = [38, 52, 44, 66, 58, 74, 62, 82, 70, 90, 78, 96]

function SaasPanel() {
    return (
        <div className="flex h-full flex-col gap-4">
            <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/10 px-2.5 py-1 text-xs font-semibold text-emerald-300">
                    <span className="studio-blink h-1.5 w-1.5 rounded-full bg-emerald-400" /> Production · Live
                </span>
                <span className="rounded-full bg-blue-400/10 px-2.5 py-1 text-xs font-semibold text-blue-300">API 99.9%</span>
                <span className="rounded-full bg-white/10 px-2.5 py-1 text-xs font-semibold text-slate-300">v1.0</span>
            </div>
            <div className="grid flex-1 grid-cols-5 gap-3">
                <div className="col-span-3 flex items-end gap-1.5 rounded-xl border border-white/10 bg-white/5 p-3" aria-hidden="true">
                    {BARS.map((h, i) => (
                        <span key={i} className="studio-grow w-full rounded-t bg-gradient-to-t from-blue-600 to-blue-300" style={{ height: `${h}%`, animationDelay: `${i * 45}ms` }} />
                    ))}
                </div>
                <div className="col-span-2 flex flex-col justify-between rounded-xl border border-white/10 bg-white/5 p-3" aria-hidden="true">
                    <span className="text-[11px] font-medium uppercase tracking-wide text-slate-400">Signups</span>
                    <svg viewBox="0 0 100 40" className="h-14 w-full overflow-visible" fill="none">
                        <path d="M0 34 C 12 30, 18 33, 28 24 S 46 26, 56 16 S 78 18, 100 4" stroke="#60a5fa" strokeWidth="2.5" strokeLinecap="round" pathLength={1} className="studio-draw" />
                    </svg>
                    <span className="text-[11px] text-slate-500">trending up</span>
                </div>
            </div>
            <span className="w-fit rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-slate-900">Shipped in weeks, not quarters</span>
        </div>
    )
}

function Ring({ label, value, to, delay }: { label: string; value: string; to: number; delay: number }) {
    return (
        <div className="flex flex-col items-center gap-1.5">
            <div className="relative h-14 w-14">
                <svg viewBox="0 0 44 44" className="h-14 w-14 -rotate-90" fill="none" aria-hidden="true">
                    <circle cx="22" cy="22" r="18" stroke="rgba(255,255,255,0.12)" strokeWidth="4" />
                    <circle cx="22" cy="22" r="18" stroke="#34d399" strokeWidth="4" strokeLinecap="round" strokeDasharray="113.1" strokeDashoffset={to} className="studio-ring" style={{ animationDelay: `${delay}ms` }} />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center text-sm font-bold text-white"><CountUp to={Number(value)} immediate duration={1.1} /></span>
            </div>
            <span className="text-[11px] font-medium text-slate-400">{label}</span>
        </div>
    )
}

function WebPanel() {
    return (
        <div className="flex h-full flex-col gap-3">
            <div className="overflow-hidden rounded-xl border border-white/10" aria-hidden="true">
                <div className="flex items-center gap-2 border-b border-white/10 bg-white/5 px-3 py-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-white/25" /><span className="h-1.5 w-1.5 rounded-full bg-white/25" /><span className="h-1.5 w-1.5 rounded-full bg-white/25" />
                    <span className="ml-2 flex-1 rounded-full bg-white/10 px-3 py-0.5 text-[10px] text-slate-400">yourbusiness.com.au</span>
                </div>
                <div className="grid grid-cols-5 gap-3 p-3">
                    <div className="col-span-3 space-y-2">
                        <span className="block h-3 w-4/5 rounded bg-white/85" />
                        <span className="block h-3 w-3/5 rounded bg-white/85" />
                        <span className="block h-2 w-full rounded bg-white/20" />
                        <span className="block h-2 w-5/6 rounded bg-white/20" />
                        <span className="mt-1 block h-5 w-20 rounded-full bg-blue-500" />
                    </div>
                    <div className="col-span-2 rounded-lg bg-gradient-to-br from-blue-400/30 to-indigo-400/30" />
                </div>
            </div>
            <div className="mt-auto flex items-start justify-around">
                <Ring label="Speed" value="99" to={1.1} delay={80} />
                <Ring label="SEO" value="100" to={0} delay={220} />
                <div className="flex flex-col items-center gap-1.5">
                    <span className="studio-pop flex h-14 w-14 items-center justify-center rounded-full bg-emerald-400/10 text-emerald-300" style={{ animationDelay: '360ms' }}>
                        <Check className="h-6 w-6" aria-hidden="true" />
                    </span>
                    <span className="text-[11px] font-medium text-slate-400">Conversion-Ready</span>
                </div>
            </div>
        </div>
    )
}

function AiPanel() {
    const nodes = [
        { icon: Inbox, label: 'Enquiry / Document', sub: 'Arrives by form, email or file' },
        { icon: Sparkles, label: 'AI Processing', sub: 'Read, sorted, drafted' },
        { icon: CalendarCheck, label: 'Booked & Synced', sub: 'Calendar and CRM updated' },
    ]
    return (
        <div className="flex h-full flex-col justify-center gap-6">
            <div className="flex items-start">
                {nodes.map((n, i) => (
                    <div key={n.label} className="flex flex-1 items-start last:flex-none">
                        <div className="studio-pop flex w-24 flex-col items-center text-center sm:w-28" style={{ animationDelay: `${i * 140}ms` }}>
                            <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/15 bg-white/[0.06] text-blue-300">
                                <n.icon className="h-5 w-5" aria-hidden="true" />
                            </span>
                            <span className="mt-2 text-xs font-semibold text-white">{n.label}</span>
                            <span className="mt-0.5 text-[10px] leading-tight text-slate-400">{n.sub}</span>
                        </div>
                        {i < nodes.length - 1 && (
                            <div className="relative mx-1 mt-6 h-px flex-1 bg-white/15" aria-hidden="true">
                                <span className="studio-pulse absolute -top-[3px] h-[7px] w-[7px] rounded-full bg-blue-400 shadow-[0_0_10px_rgba(96,165,250,0.8)]" style={{ animationDelay: `${i * 700}ms` }} />
                            </div>
                        )}
                    </div>
                ))}
            </div>
            <p className="rounded-xl bg-white/5 px-3 py-2 text-center text-xs text-slate-300">Repetitive intake work, automated end to end.</p>
        </div>
    )
}

const z = (px: number) => ({ transform: `translateZ(${px}px)` })

export default function StudioPreview() {
    const [active, setActive] = useState(0)
    const [hover, setHover] = useState(false)
    const [hold, setHold] = useState(false)
    const [reduced, setReduced] = useState(false)
    const [finePointer, setFinePointer] = useState(false)
    const holdTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
    const tabRefs = useRef<(HTMLButtonElement | null)[]>([])
    const frame = useRef<HTMLDivElement>(null)
    const prefersReduced = useReducedMotion()

    // Cursor-driven 3D tilt: springs on rotateX / rotateY
    const px = useMotionValue(0.5)
    const py = useMotionValue(0.5)
    const rotateY = useSpring(useTransform(px, [0, 1], [-22, 22]), { stiffness: 200, damping: 16, mass: 0.6 })
    const rotateX = useSpring(useTransform(py, [0, 1], [18, -18]), { stiffness: 200, damping: 16, mass: 0.6 })
    // Luminous glare that follows the cursor + a glow that swells on hover
    const glow = useSpring(0, { stiffness: 140, damping: 20 })
    const gx = useTransform(px, [0, 1], [0, 100])
    const gy = useTransform(py, [0, 1], [0, 100])
    const glare = useMotionTemplate`radial-gradient(circle at ${gx}% ${gy}%, rgba(191,219,254,0.34), rgba(96,165,250,0.12) 38%, transparent 62%)`
    const halo = useTransform(glow, [0, 1], ['0 30px 80px -30px rgba(59,130,246,0.55)', '0 44px 120px -18px rgba(96,165,250,0.95)'])
    const tilt = finePointer && !prefersReduced

    useEffect(() => {
        const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
        const fine = window.matchMedia('(hover: hover) and (pointer: fine)')
        setReduced(mq.matches)
        setFinePointer(fine.matches)
        const a = () => setReduced(mq.matches)
        const b = () => setFinePointer(fine.matches)
        mq.addEventListener('change', a)
        fine.addEventListener('change', b)
        return () => {
            mq.removeEventListener('change', a)
            fine.removeEventListener('change', b)
            if (holdTimer.current) clearTimeout(holdTimer.current)
        }
    }, [])

    const paused = hover || hold || reduced
    useEffect(() => {
        if (paused) return
        const t = setTimeout(() => setActive((a) => (a + 1) % TABS.length), CYCLE_MS)
        return () => clearTimeout(t)
    }, [active, paused])

    const select = (i: number, byUser = true) => {
        setActive(i)
        if (byUser) {
            setHold(true)
            if (holdTimer.current) clearTimeout(holdTimer.current)
            holdTimer.current = setTimeout(() => setHold(false), HOLD_MS)
        }
    }

    const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
        e.preventDefault()
        const next = (active + (e.key === 'ArrowRight' ? 1 : TABS.length - 1)) % TABS.length
        select(next)
        tabRefs.current[next]?.focus()
    }

    const onMove = (e: MouseEvent<HTMLDivElement>) => {
        if (!tilt || !frame.current) return
        const r = frame.current.getBoundingClientRect()
        px.set(Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)))
        py.set(Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)))
    }
    const onLeave = () => {
        setHover(false)
        glow.set(0)
        px.set(0.5)
        py.set(0.5)
    }

    return (
        <div className="mx-auto w-full max-w-md" onMouseEnter={() => { setHover(true); glow.set(1) }} onMouseMove={onMove} onMouseLeave={onLeave} onFocus={() => setHover(true)} onBlur={() => setHover(false)}>
            <div ref={frame} style={{ perspective: 1200 }}>
                <motion.div style={tilt ? { rotateX, rotateY, transformStyle: 'preserve-3d' } : undefined} className="relative rounded-2xl">
                    {/* Frosted glass plane (kept separate: backdrop-filter would flatten the 3D layers above it) */}
                    <motion.div aria-hidden="true" style={{ ...(tilt ? { boxShadow: halo } : {}), background: 'linear-gradient(rgba(255,255,255,0.05), rgba(255,255,255,0.05)), rgba(6,9,19,0.58)' }} className="absolute inset-0 rounded-2xl border border-white/15 shadow-[0_30px_80px_-30px_rgba(59,130,246,0.55)] backdrop-blur-xl" />
                    {tilt && <motion.div aria-hidden="true" style={{ background: glare, opacity: glow }} className="pointer-events-none absolute inset-0 rounded-2xl" />}

                    <div className="relative" style={tilt ? { transformStyle: 'preserve-3d' } : undefined}>
                        {/* Window chrome */}
                        <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3" style={tilt ? z(18) : undefined}>
                            <div className="flex gap-1.5" aria-hidden="true">
                                <span className="h-2.5 w-2.5 rounded-full bg-red-400/80" />
                                <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
                            </div>
                            <span className="flex-1 text-center text-[11px] font-medium text-slate-400">Live Studio Preview</span>
                            <span className="w-9" aria-hidden="true" />
                        </div>

                        {/* Tabs */}
                        <div role="tablist" aria-label="What we build" onKeyDown={onKeyDown} className="flex flex-wrap gap-1.5 px-4 pt-4" style={tilt ? z(36) : undefined}>
                            {TABS.map((t, i) => (
                                <button
                                    key={t}
                                    ref={(el) => { tabRefs.current[i] = el }}
                                    role="tab"
                                    id={`studio-tab-${i}`}
                                    aria-selected={active === i}
                                    aria-controls="studio-panel"
                                    tabIndex={active === i ? 0 : -1}
                                    onClick={() => select(i)}
                                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                                        active === i ? 'bg-white text-slate-900' : 'bg-white/10 text-slate-300 hover:bg-white/20 hover:text-white'
                                    }`}
                                >
                                    {t}
                                </button>
                            ))}
                        </div>

                        {/* Panel: fixed height so switching tabs never shifts the layout */}
                        <div id="studio-panel" role="tabpanel" aria-labelledby={`studio-tab-${active}`} className="h-72 overflow-hidden p-4 text-white sm:h-[19rem]" style={tilt ? z(54) : undefined}>
                            <div key={active} className="studio-pane h-full">
                                {active === 0 && <SaasPanel />}
                                {active === 1 && <WebPanel />}
                                {active === 2 && <AiPanel />}
                            </div>
                        </div>
                    </div>
                </motion.div>
            </div>
            <p className="mt-3 text-center text-[11px] text-slate-500">Illustrative preview</p>
        </div>
    )
}
