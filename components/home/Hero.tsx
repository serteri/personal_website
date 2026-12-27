import Link from 'next/link';
import { AppWindow, Globe, PhoneCall } from 'lucide-react';
import HeroAuditForm from './HeroAuditForm';
import HeroPanel from './HeroPanel';
import { focusOnDark, primaryButton, wrap } from './ui';

// Shown until the audit is switched on.
function CallPanel() {
    const items = [
        [Globe, 'Your website', 'Where enquiries are being lost'],
        [PhoneCall, 'Your phone', 'What happens to calls you miss'],
        [AppWindow, 'Your admin', 'What software or AI could take over'],
    ] as const;
    return (
        <HeroPanel>
            <h2 className="text-2xl font-bold tracking-tight text-navy">Your free 20-minute call</h2>
            <p className="mt-1 text-sm text-slate-600 sm:text-base">We look at three things and tell you what to do first.</p>
            <ul className="mt-5 space-y-3">
                {items.map(([Icon, title, text]) => (
                    <li key={title} className="flex items-center gap-4 rounded-xl bg-blue-50 p-4">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-white">
                            <Icon aria-hidden="true" className="h-5 w-5" />
                        </span>
                        <div>
                            <h3 className="font-semibold text-navy">{title}</h3>
                            <p className="text-sm text-slate-600">{text}</p>
                        </div>
                    </li>
                ))}
            </ul>
        </HeroPanel>
    );
}

export default function Hero({ auditEnabled }: { auditEnabled: boolean }) {
    return (
        <section className="relative overflow-hidden bg-navy px-4 py-5 text-white sm:px-6 sm:py-8 md:py-12">
            {/* Decoration only */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_80%_at_85%_20%,rgba(37,99,235,0.45),transparent_70%),radial-gradient(40%_60%_at_0%_100%,rgba(34,211,238,0.14),transparent_70%)]"
            />
            {/* Source order is the phone order: the form comes before the buttons. Wide screens place them in two columns. */}
            <div className={`${wrap} relative grid items-center gap-5 md:gap-8 lg:grid-cols-2 lg:gap-x-14 lg:gap-y-6`}>
                <div className="lg:col-start-1 lg:row-start-1 lg:self-end">
                    <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-3 py-1 text-xs font-semibold text-blue-100 sm:text-sm">
                        <span aria-hidden="true" className="h-2 w-2 rounded-full bg-cyan-300" />
                        Altiq Design · Albion, Brisbane
                    </p>
                    <h1 className="mt-3 text-balance text-[1.75rem] font-bold leading-[1.1] tracking-tight sm:mt-4 sm:text-5xl lg:text-[3.25rem]">
                        Web Design, Software &amp;{' '}
                        <span className="bg-gradient-to-r from-blue-300 to-cyan-200 bg-clip-text text-transparent">AI Solutions</span> for Brisbane Businesses
                    </h1>
                    <p className="mt-3 max-w-lg text-sm leading-relaxed text-slate-300 sm:mt-4 sm:text-lg">
                        Win more enquiries, answer the calls you miss with AI and spend less time on admin.
                    </p>
                </div>
                <div className={`lg:col-start-2 lg:row-span-2 lg:row-start-1 ${auditEnabled ? '' : 'order-last lg:order-none'}`}>
                    {auditEnabled ? <HeroAuditForm /> : <CallPanel />}
                </div>
                <div className="flex flex-col gap-1 sm:flex-row sm:gap-3 lg:col-start-1 lg:row-start-2 lg:self-start">
                    <Link href="/booking" className={`${primaryButton} ${focusOnDark}`}>
                        Book a Free 20-Minute Call
                    </Link>
                    <a
                        href="#work"
                        className={`inline-flex min-h-[44px] items-center justify-center rounded-lg px-6 text-base font-semibold text-white underline underline-offset-4 hover:bg-white/10 sm:min-h-[48px] sm:border sm:border-white/30 sm:no-underline ${focusOnDark}`}
                    >
                        See Our Work
                    </a>
                </div>
            </div>
        </section>
    );
}
