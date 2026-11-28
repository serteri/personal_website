// Pure HTML/CSS product preview for the hero: no images, canvas or client JS.
const bars = Array.from({ length: 26 }, (_, i) => 30 + ((i * 37) % 62)) // varied static heights

export default function LiveCallCard() {
    return (
        <figure
            aria-label="Example AI receptionist call: burst pipe in Paddington, marked urgent, summary sent and slot offered"
            className="relative mx-auto w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_20px_50px_-20px_rgba(15,23,42,0.25)] sm:p-6"
        >
            <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-600">
                    <span className="relative flex h-2 w-2">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-500 opacity-60 motion-reduce:animate-none" />
                        <span className="relative inline-flex h-2 w-2 rounded-full bg-red-500" />
                    </span>
                    Live
                </span>
                <span className="text-xs text-slate-400">Example call</span>
            </div>

            <div className="mt-5 flex h-14 items-center justify-center gap-[3px]" aria-hidden="true">
                {bars.map((h, i) => (
                    <span key={i} className="wave-bar w-[3px] rounded-full bg-blue-500/80" style={{ height: `${h}%`, animationDelay: `${(i % 9) * 0.12}s` }} />
                ))}
            </div>

            <div className="mt-5 rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                <div className="flex items-start justify-between gap-3">
                    <div>
                        <p className="text-base font-semibold text-slate-900">Burst pipe — Paddington</p>
                        <p className="mt-0.5 text-sm text-slate-500">Water still running · caller found the mains</p>
                    </div>
                    <span className="shrink-0 rounded-full bg-red-600 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-white">Urgent</span>
                </div>
                <dl className="mt-4 grid grid-cols-3 gap-3 text-xs">
                    {[
                        ['Suburb', 'Paddington'],
                        ['Callback', 'Captured'],
                        ['Trade', 'Plumbing'],
                    ].map(([k, v]) => (
                        <div key={k}>
                            <dt className="text-slate-400">{k}</dt>
                            <dd className="mt-0.5 font-medium text-slate-800">{v}</dd>
                        </div>
                    ))}
                </dl>
            </div>

            <figcaption className="mt-4 flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                    <span aria-hidden="true">✓</span> Summary sent · Slot offered
                </span>
                <span className="font-mono text-xs text-slate-400">24/7</span>
            </figcaption>
        </figure>
    )
}
