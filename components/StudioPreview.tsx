'use client'

import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { CalendarCheck, Check, Inbox, Sparkles } from 'lucide-react'

// Hero "Live Studio Preview": auto-cycling, clickable tabs for our three pillars. Pure React + CSS (no libraries,
// no images). Illustrative UI only: the values shown are mock-ups, not live metrics.

const TABS = ['SaaS & MVPs', 'Web Design', 'AI Workflows'] as const
const CYCLE_MS = 4500
const HOLD_MS = 10000 // after a click, stay put this long

const BARS = [38, 52, 44, 66, 58, 74, 62, 82, 70, 90, 78, 96]

function SaasPanel() {
    return (
        <div className="flex h-full flex-col gap-4">
            <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 studio-blink" /> Production · Live
                </span>
                <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">API 99.9%</span>
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">v1.0</span>
            </div>
            <div className="grid flex-1 grid-cols-5 gap-3">
                <div className="col-span-3 flex items-end gap-1.5 rounded-xl border border-slate-100 bg-slate-50/70 p-3" aria-hidden="true">
                    {BARS.map((h, i) => (
                        <span
                            key={i}
                            className="studio-grow w-full rounded-t bg-gradient-to-t from-blue-600 to-blue-400"
                            style={{ height: `${h}%`, animationDelay: `${i * 45}ms` }}
                        />
                    ))}
                </div>
                <div className="col-span-2 flex flex-col justify-between rounded-xl border border-slate-100 bg-slate-50/70 p-3" aria-hidden="true">
                    <span className="text-[11px] font-medium uppercase tracking-wide text-slate-400">Signups</span>
                    <svg viewBox="0 0 100 40" className="h-14 w-full overflow-visible" fill="none">
                        <path
                            d="M0 34 C 12 30, 18 33, 28 24 S 46 26, 56 16 S 78 18, 100 4"
                            stroke="#2563eb"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            pathLength={1}
                            className="studio-draw"
                        />
                    </svg>
                    <span className="text-[11px] text-slate-400">trending up</span>
                </div>
            </div>
            <span className="w-fit rounded-full bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white">Shipped in weeks, not quarters</span>
        </div>
    )
}

function Ring({ label, value, to, delay }: { label: string; value: string; to: number; delay: number }) {
    return (
        <div className="flex flex-col items-center gap-1.5">
            <div className="relative h-14 w-14">
                <svg viewBox="0 0 44 44" className="h-14 w-14 -rotate-90" fill="none" aria-hidden="true">
                    <circle cx="22" cy="22" r="18" stroke="#e2e8f0" strokeWidth="4" />
                    <circle
                        cx="22"
                        cy="22"
                        r="18"
                        stroke="#10b981"
                        strokeWidth="4"
                        strokeLinecap="round"
                        strokeDasharray="113.1"
                        strokeDashoffset={to}
                        className="studio-ring"
                        style={{ animationDelay: `${delay}ms` }}
                    />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center text-sm font-bold text-slate-900">{value}</span>
            </div>
            <span className="text-[11px] font-medium text-slate-500">{label}</span>
        </div>
    )
}

function WebPanel() {
    return (
        <div className="flex h-full flex-col gap-3">
            <div className="overflow-hidden rounded-xl border border-slate-200" aria-hidden="true">
                <div className="flex items-center gap-2 border-b border-slate-200 bg-slate-50 px-3 py-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-slate-300" />
                    <span className="h-1.5 w-1.5 rounded-full bg-slate-300" />
                    <span className="h-1.5 w-1.5 rounded-full bg-slate-300" />
                    <span className="ml-2 flex-1 rounded-full bg-white px-3 py-0.5 text-[10px] text-slate-400">yourbusiness.com.au</span>
                </div>
                <div className="grid grid-cols-5 gap-3 p-3">
                    <div className="col-span-3 space-y-2">
                        <span className="block h-3 w-4/5 rounded bg-slate-900" />
                        <span className="block h-3 w-3/5 rounded bg-slate-900" />
                        <span className="block h-2 w-full rounded bg-slate-200" />
                        <span className="block h-2 w-5/6 rounded bg-slate-200" />
                        <span className="mt-1 block h-5 w-20 rounded-full bg-blue-600" />
                    </div>
                    <div className="col-span-2 rounded-lg bg-gradient-to-br from-blue-100 to-indigo-100" />
                </div>
            </div>
            <div className="mt-auto flex items-start justify-around">
                <Ring label="Speed" value="99" to={1.1} delay={80} />
                <Ring label="SEO" value="100" to={0} delay={220} />
                <div className="flex flex-col items-center gap-1.5">
                    <span className="studio-pop flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600" style={{ animationDelay: '360ms' }}>
                        <Check className="h-6 w-6" aria-hidden="true" />
                    </span>
                    <span className="text-[11px] font-medium text-slate-500">Conversion-Ready</span>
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
                            <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 bg-white text-blue-600 shadow-sm">
                                <n.icon className="h-5 w-5" aria-hidden="true" />
                            </span>
                            <span className="mt-2 text-xs font-semibold text-slate-900">{n.label}</span>
                            <span className="mt-0.5 text-[10px] leading-tight text-slate-500">{n.sub}</span>
                        </div>
                        {i < nodes.length - 1 && (
                            <div className="relative mx-1 mt-6 h-px flex-1 bg-slate-200" aria-hidden="true">
                                <span className="studio-pulse absolute -top-[3px] h-[7px] w-[7px] rounded-full bg-blue-500 shadow-[0_0_8px_rgba(37,99,235,0.6)]" style={{ animationDelay: `${i * 700}ms` }} />
                            </div>
                        )}
                    </div>
                ))}
            </div>
            <p className="rounded-xl bg-slate-50 px-3 py-2 text-center text-xs text-slate-600">Repetitive intake work, automated end to end.</p>
        </div>
    )
}

export default function StudioPreview() {
    const [active, setActive] = useState(0)
    const [hover, setHover] = useState(false)
    const [hold, setHold] = useState(false)
    const [reduced, setReduced] = useState(false)
    const holdTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
    const tabRefs = useRef<(HTMLButtonElement | null)[]>([])

    useEffect(() => {
        const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
        setReduced(mq.matches)
        const onChange = () => setReduced(mq.matches)
        mq.addEventListener('change', onChange)
        return () => {
            mq.removeEventListener('change', onChange)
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

    return (
        <div
            className="mx-auto w-full max-w-md"
            onMouseEnter={() => setHover(true)}
            onMouseLeave={() => setHover(false)}
            onFocus={() => setHover(true)}
            onBlur={() => setHover(false)}
        >
            <div className="rounded-2xl border border-slate-200 bg-white shadow-[0_24px_60px_-24px_rgba(15,23,42,0.3)] transition-transform duration-300 ease-out hover:[transform:perspective(1100px)_rotateX(1.5deg)_rotateY(-2.5deg)_translateY(-4px)] motion-reduce:transition-none motion-reduce:hover:transform-none">
                {/* Window chrome */}
                <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-3">
                    <div className="flex gap-1.5" aria-hidden="true">
                        <span className="h-2.5 w-2.5 rounded-full bg-red-400/80" />
                        <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                        <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
                    </div>
                    <span className="flex-1 text-center text-[11px] font-medium text-slate-400">Live Studio Preview</span>
                    <span className="w-9" aria-hidden="true" />
                </div>

                {/* Tabs */}
                <div role="tablist" aria-label="What we build" onKeyDown={onKeyDown} className="flex flex-wrap gap-1.5 px-4 pt-4">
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
                                active === i ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                            }`}
                        >
                            {t}
                        </button>
                    ))}
                </div>

                {/* Panel: fixed height so switching tabs never shifts the layout */}
                <div id="studio-panel" role="tabpanel" aria-labelledby={`studio-tab-${active}`} className="h-72 overflow-hidden p-4 sm:h-[19rem]">
                    <div key={active} className="studio-pane h-full">
                        {active === 0 && <SaasPanel />}
                        {active === 1 && <WebPanel />}
                        {active === 2 && <AiPanel />}
                    </div>
                </div>
            </div>
            <p className="mt-3 text-center text-[11px] text-slate-400">Illustrative preview</p>
        </div>
    )
}
