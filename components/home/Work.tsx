import Link from 'next/link';
import BrowserShot from './BrowserShot';
import { eyebrow, focusOnLight, h2, section, textLink, wrap } from './ui';

// Our own products, not client work: the section says so in its intro.
const builds = [
    { name: 'FlightAgent', slug: 'flightagent', host: 'flightagent.io', image: '/projects/flightagent.png', text: 'Flight disruption alerts and EU261 compensation guidance in one place.' },
    { name: 'LogiVisa', slug: 'logivisa', host: 'logivisa.com', image: '/projects/logivisa.png', text: 'Australian occupation search, points calculation and visa comparison.' },
    { name: 'ProviderShield', slug: 'provider-shield', host: 'providershield.com.au', image: '/projects/providershield.png', text: 'Flags missing details in NDIS documentation before they become a compliance risk.' },
];

export default function Work() {
    return (
        <section id="work" className={`${section} scroll-mt-20 border-b border-slate-200 bg-slate-50`}>
            <div className={wrap}>
                <p className={`${eyebrow} text-blue-700`}>Our Work</p>
                <h2 className={`${h2} mt-2 text-navy`}>Live products we have built in Brisbane</h2>
                <p className="mt-3 max-w-2xl text-slate-600">These are our own products, designed and built by us. They are not client commissions.</p>
                <ul className="mt-8 grid gap-6 md:mt-10 md:grid-cols-3 md:gap-5">
                    {builds.map((b) => (
                        <li key={b.slug} className="grid grid-cols-[6.5rem_1fr] content-start gap-x-4 md:flex md:flex-col">
                            <BrowserShot src={b.image} alt={`${b.name} website screenshot`} host={b.host} sizes="(min-width: 768px) 33vw, 120px" compact className="row-span-2 self-start md:self-auto" />
                            <div className="md:mt-4">
                                <h3 className="text-lg font-semibold tracking-tight text-navy md:text-xl">{b.name}</h3>
                                <p className="mt-1 text-sm leading-relaxed text-slate-600 md:mb-2">{b.text}</p>
                            </div>
                            <div className="col-start-2 flex flex-wrap gap-x-5 md:mt-auto md:gap-x-6">
                                <Link href={`/case-studies/${b.slug}`} aria-label={`Case study: ${b.name}`} className={`${textLink} ${focusOnLight} text-blue-700`}>
                                    Case study <span aria-hidden="true">→</span>
                                </Link>
                                <a href={`https://${b.host}`} target="_blank" rel="noopener noreferrer" aria-label={`Visit site: ${b.name} (opens in a new tab)`} className={`${textLink} ${focusOnLight} text-slate-700`}>
                                    Visit site <span aria-hidden="true">↗</span>
                                </a>
                            </div>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    );
}
