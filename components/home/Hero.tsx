import Link from 'next/link';
import BrowserShot from './BrowserShot';
import { focusOnLight, primaryButton, secondaryButton, wrap } from './ui';

export default function Hero() {
    return (
        <section className="border-b border-slate-200 bg-slate-50 px-4 py-12 sm:px-6 md:py-16 lg:py-20">
            <div className={`${wrap} grid items-center gap-12 lg:grid-cols-[1.05fr_1fr]`}>
                <div>
                    <p className="text-sm font-semibold text-blue-700">Altiq Design · Albion, Brisbane</p>
                    <h1 className="mt-4 text-balance text-4xl font-semibold leading-[1.08] tracking-tight text-navy sm:text-5xl">
                        Web Design, Software &amp; AI Solutions for Brisbane Businesses
                    </h1>
                    <p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-600">
                        Get more enquiries from your website, stop losing jobs to missed calls and spend less of your week on manual admin.
                    </p>
                    <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                        <Link href="/booking" className={`${primaryButton} ${focusOnLight}`}>
                            Book a Free 20-Minute Call
                        </Link>
                        <a href="#work" className={`${secondaryButton} ${focusOnLight}`}>
                            See Our Work
                        </a>
                    </div>
                </div>
                <figure>
                    <div className="relative pb-10 sm:pb-14">
                        <BrowserShot
                            src="/projects/providershield-tools.png"
                            alt="ProviderShield feature overview: progress notes, document check, timesheet conflicts and participant records"
                            host="providershield.com.au"
                            sizes="(min-width: 1024px) 480px, 90vw"
                            priority
                            className="ml-auto w-[92%] shadow-xl shadow-slate-900/10"
                        />
                        <BrowserShot
                            src="/projects/logivisa-occupation.png"
                            alt="LogiVisa occupation page showing skills assessment references with their source and review date"
                            host="logivisa.com"
                            sizes="(min-width: 1024px) 300px, 55vw"
                            className="absolute bottom-0 left-0 w-[56%] shadow-2xl shadow-slate-900/20"
                        />
                    </div>
                    <figcaption className="mt-3 text-right text-sm text-slate-600">Our own products: ProviderShield and LogiVisa</figcaption>
                </figure>
            </div>
        </section>
    );
}
