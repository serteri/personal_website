import Link from 'next/link';
import HeroAuditForm from './HeroAuditForm';
import { focusOnLight, primaryButton, secondaryButton, wrap } from './ui';

// Shown until the audit is switched on. Every line repeats how we already describe working with clients.
function CallPanel() {
    const items = [
        ['Where enquiries get lost', 'Your website, missed calls or manual admin: we start with what costs you most.'],
        ['What to do first', 'A plain answer on what is worth building now and what can wait.'],
        ['A clear proposal', 'If it is a fit, you receive the scope, timeline and cost in writing.'],
    ];
    return (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-900/5 sm:p-8">
            <h2 className="text-xl font-semibold tracking-tight text-navy">On your free 20-minute call</h2>
            <ol className="mt-4 divide-y divide-slate-100">
                {items.map(([title, text], i) => (
                    <li key={title} className="flex gap-4 py-4 last:pb-0">
                        <span aria-hidden="true" className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-50 text-sm font-semibold text-blue-700">
                            {i + 1}
                        </span>
                        <div>
                            <h3 className="font-semibold text-navy">{title}</h3>
                            <p className="mt-1 text-sm leading-relaxed text-slate-600">{text}</p>
                        </div>
                    </li>
                ))}
            </ol>
        </div>
    );
}

export default function Hero({ auditEnabled }: { auditEnabled: boolean }) {
    return (
        <section className="border-b border-slate-200 bg-slate-50 px-4 py-10 sm:px-6 md:py-14">
            <div className={`${wrap} grid items-center gap-8 lg:grid-cols-2 lg:gap-12`}>
                <div>
                    <p className="text-sm font-semibold text-blue-700">Altiq Design · Albion, Brisbane</p>
                    <h1 className="mt-3 text-balance text-[2rem] font-semibold leading-[1.1] tracking-tight text-navy sm:text-[2.75rem]">
                        Web Design &amp; Software to Help Brisbane Businesses Win More Enquiries
                    </h1>
                    <p className="mt-4 max-w-xl text-lg leading-relaxed text-slate-600">
                        A clearer website, an AI receptionist for the calls you miss and less manual admin, built in Brisbane.
                    </p>
                    <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                        <Link href="/booking" className={`${primaryButton} ${focusOnLight}`}>
                            Book a Free 20-Minute Call
                        </Link>
                        <a href="#work" className={`${secondaryButton} ${focusOnLight}`}>
                            See Our Work
                        </a>
                    </div>
                </div>
                {auditEnabled ? <HeroAuditForm /> : <CallPanel />}
            </div>
        </section>
    );
}
