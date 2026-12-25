// The card on the right of the hero, shared by the audit form and the panel shown while the audit is off.
export default function HeroPanel({ children }: { children: React.ReactNode }) {
    return (
        <div className="rounded-[1.4rem] bg-gradient-to-br from-blue-400 via-blue-600 to-cyan-300 p-[2px] shadow-2xl shadow-blue-900/50">
            <div className="rounded-[1.3rem] bg-white p-5 text-ink sm:p-8">{children}</div>
        </div>
    );
}
