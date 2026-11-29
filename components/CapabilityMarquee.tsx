// Slow capability ticker under the hero. Pure CSS: pauses on hover, and with prefers-reduced-motion it becomes a
// static, centered, wrapping list (see .marquee rules in globals.css).
const ITEMS = [
    'Web Design & Development',
    'SaaS & MVPs',
    'AI Workflows',
    'Document Automation',
    '24/7 AI Voice Receptionists',
    'Built in Brisbane, QLD',
]

function Row({ hidden = false }: { hidden?: boolean }) {
    return (
        <ul className={`flex shrink-0 items-center ${hidden ? 'marquee-dup' : ''}`} aria-hidden={hidden || undefined}>
            {ITEMS.map((t) => (
                <li key={t} className="flex items-center whitespace-nowrap text-sm font-medium tracking-wide text-slate-400">
                    <span className="mx-6 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-400/70" aria-hidden="true" />
                    {t}
                </li>
            ))}
        </ul>
    )
}

export default function CapabilityMarquee() {
    return (
        <section aria-label="Our capabilities" className="marquee border-y border-white/10 bg-[#060913] py-4">
            <div className="marquee-mask overflow-hidden">
                <div className="marquee-track flex w-max">
                    <Row />
                    <Row hidden />
                </div>
            </div>
        </section>
    )
}
