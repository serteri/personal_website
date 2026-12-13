import type { ReactNode } from 'react'
import { Check, TriangleAlert } from 'lucide-react'

// Miniature interface mock-ups for the "Selected builds" showcase. Pure markup, illustrative only (not live data).

export type PreviewId = 'voice' | 'flight' | 'shield' | 'visa'

function Frame({ host, children }: { host: string; children: ReactNode }) {
    return (
        <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-white shadow-[0_30px_80px_-30px_rgba(59,130,246,0.55)]">
            <div className="flex items-center gap-2 border-b border-slate-200 bg-slate-50 px-3 py-2">
                <span className="h-2 w-2 rounded-full bg-red-400/80" />
                <span className="h-2 w-2 rounded-full bg-amber-400/80" />
                <span className="h-2 w-2 rounded-full bg-emerald-400/80" />
                <span className="ml-2 flex-1 truncate rounded-full bg-white px-3 py-0.5 text-[10px] text-slate-400">{host}</span>
            </div>
            <div className="flex-1 overflow-hidden p-4 text-slate-900">{children}</div>
        </div>
    )
}

const pill = 'rounded-full px-2 py-0.5 text-[10px] font-semibold'

function Voice() {
    const rows = [
        ['New enquiry — Newstead', 'Booked · Growth plan', 'bg-emerald-50 text-emerald-700'],
        ['After-hours call — Indooroopilly', 'Summary sent', 'bg-blue-50 text-blue-700'],
        ['Overflow call — Chermside', 'Callback captured', 'bg-slate-100 text-slate-600'],
    ]
    return (
        <Frame host="altiqdesign.com/ai-receptionist">
            <div className="flex items-center justify-between">
                <p className="text-sm font-bold">Call log</p>
                <span className={`${pill} inline-flex items-center gap-1 bg-red-50 text-red-600`}>
                    <span className="h-1.5 w-1.5 rounded-full bg-red-500" /> Live
                </span>
            </div>
            <ul className="mt-3 space-y-2">
                {rows.map(([t, s, c]) => (
                    <li key={t} className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2.5">
                        <span className="truncate text-xs font-medium">{t}</span>
                        <span className={`${pill} shrink-0 ${c}`}>{s}</span>
                    </li>
                ))}
            </ul>
            <div className="mt-3 rounded-xl border border-slate-100 p-3">
                <p className="text-[11px] font-semibold text-slate-500">Job summary</p>
                <dl className="mt-2 grid grid-cols-3 gap-2 text-[11px]">
                    {[['Suburb', 'Newstead'], ['Urgency', 'Routine'], ['Next step', 'Callback']].map(([k, v]) => (
                        <div key={k}><dt className="text-slate-400">{k}</dt><dd className="font-semibold">{v}</dd></div>
                    ))}
                </dl>
            </div>
        </Frame>
    )
}

function Flight() {
    return (
        <Frame host="flightagent.io">
            <div className="flex items-center justify-between">
                <p className="text-sm font-bold">FRA <span className="text-slate-400">→</span> JFK</p>
                <span className={`${pill} bg-amber-50 text-amber-700`}>Delayed 3h 05m</span>
            </div>
            <div className="mt-4 flex items-center gap-2" aria-hidden="true">
                <span className="h-2.5 w-2.5 rounded-full bg-slate-900" />
                <span className="h-px flex-1 bg-gradient-to-r from-slate-900 via-amber-400 to-slate-200" />
                <span className="h-2.5 w-2.5 rounded-full border-2 border-slate-300 bg-white" />
            </div>
            <div className="mt-1 flex justify-between text-[10px] text-slate-400"><span>Scheduled 10:30</span><span>Now 13:35</span></div>
            <ul className="mt-4 space-y-2 text-xs">
                {['Flight monitored automatically', 'Disruption alert sent to your phone'].map((t) => (
                    <li key={t} className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />{t}</li>
                ))}
            </ul>
            <div className="mt-4 rounded-xl bg-blue-50 p-3">
                <p className="text-xs font-semibold text-blue-800">You may be eligible for EU261 compensation</p>
                <span className="mt-2 inline-block rounded-full bg-blue-600 px-3 py-1 text-[11px] font-semibold text-white">Check eligibility</span>
            </div>
        </Frame>
    )
}

function Shield() {
    const rows: [boolean, string][] = [
        [true, 'Service agreement on file'],
        [false, 'Progress note: missing date'],
        [false, 'Hours differ between invoice and notes'],
        [true, 'Support plan up to date'],
    ]
    return (
        <Frame host="providershield.com.au">
            <div className="flex items-center justify-between">
                <p className="text-sm font-bold">Documentation review</p>
                <span className={`${pill} bg-amber-50 text-amber-700`}>2 need attention</span>
            </div>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full w-1/2 rounded-full bg-emerald-500" /></div>
            <ul className="mt-4 space-y-2">
                {rows.map(([ok, t]) => (
                    <li key={t} className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-xs ${ok ? 'border-slate-100 bg-slate-50/70' : 'border-amber-200 bg-amber-50/60'}`}>
                        {ok ? <Check className="h-3.5 w-3.5 shrink-0 text-emerald-600" aria-hidden="true" /> : <TriangleAlert className="h-3.5 w-3.5 shrink-0 text-amber-600" aria-hidden="true" />}
                        <span className="font-medium">{t}</span>
                    </li>
                ))}
            </ul>
        </Frame>
    )
}

function Visa() {
    return (
        <Frame host="logivisa.com">
            <p className="text-sm font-bold">Occupation search</p>
            <div className="mt-3 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-500">software engineer</div>
            <div className="mt-2 flex items-center justify-between rounded-xl border border-blue-200 bg-blue-50/60 px-3 py-2.5">
                <span className="text-xs font-semibold">Software Engineer</span>
                <span className="font-mono text-[10px] text-slate-500">ANZSCO 261313</span>
            </div>
            <p className="mt-4 text-[11px] font-semibold text-slate-500">Visa comparison</p>
            <div className="mt-2 grid grid-cols-3 gap-2 text-center">
                {['189', '190', '491'].map((v) => (
                    <div key={v} className="rounded-xl border border-slate-100 bg-slate-50/70 py-3">
                        <p className="text-[10px] text-slate-400">Subclass</p>
                        <p className="text-sm font-bold">{v}</p>
                    </div>
                ))}
            </div>
            <div className="mt-4">
                <div className="flex justify-between text-[11px] text-slate-500"><span>Points estimate</span><span>Guided assessment</span></div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full w-2/3 rounded-full bg-gradient-to-r from-blue-600 to-indigo-500" /></div>
            </div>
        </Frame>
    )
}

export default function BuildPreview({ id }: { id: PreviewId }) {
    return id === 'voice' ? <Voice /> : id === 'flight' ? <Flight /> : id === 'shield' ? <Shield /> : <Visa />
}
