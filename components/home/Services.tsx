import Link from 'next/link';
import { AppWindow, Globe, PhoneCall, Wrench } from 'lucide-react';
import { eyebrow, focusOnDark, focusOnLight, h2, primaryButton, textLink, wrap } from './ui';

const services = [
    {
        icon: Globe,
        outcome: 'Get found and get enquiries',
        title: 'Web Design & Customer Acquisition',
        points: ['New websites and redesigns', 'Local SEO foundations', 'Enquiry and booking forms'],
        href: '/services/conversion-websites',
        cta: 'Web design services',
    },
    {
        icon: PhoneCall,
        outcome: 'Never lose a missed call',
        title: 'AI Receptionist & Lead Automation',
        points: ['AI answers calls and website chat', 'Captures job, suburb and urgency', 'Live demo you can try'],
        href: '/ai-receptionist',
        cta: 'AI Receptionist details',
    },
    {
        icon: AppWindow,
        outcome: 'Cut the manual admin',
        title: 'Custom Software & Business Automation',
        points: ['Web apps and SaaS products', 'Internal tools and dashboards', 'Document and workflow automation'],
        href: '/services/mvp-saas-engineering',
        cta: 'Software services',
    },
];

export default function Services() {
    return (
        <section id="services" className="scroll-mt-20 bg-slate-50 px-4 py-10 sm:px-6 md:pb-16 md:pt-8">
            <div className={wrap}>
                <p className={`${eyebrow} text-blue-700`}>Services</p>
                <h2 className={`${h2} mt-2 text-navy`}>More enquiries, fewer missed calls, less admin</h2>
                <div className="mt-5 grid gap-5 rounded-2xl bg-navy p-5 text-white shadow-sm sm:p-6 md:grid-cols-[1.6fr_1fr] md:items-center">
                    <div>
                        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 text-cyan-200">
                            <Wrench aria-hidden="true" className="h-6 w-6" />
                        </span>
                        <p className="mt-4 text-sm font-semibold text-cyan-200">Built an app with AI and got stuck?</p>
                        <h3 className="mt-1 text-2xl font-bold tracking-tight">AI App Rescue</h3>
                        <p className="mt-3 max-w-xl text-slate-200">We assess unfinished or unreliable AI-built web apps, agree what to fix, then repair and hand them back. Delivered remotely across Australia and internationally.</p>
                    </div>
                    <div className="md:justify-self-end">
                        <Link href="/services/ai-app-rescue" className={`${primaryButton} ${focusOnDark} w-full md:w-auto`}>
                            Get your app assessed <span aria-hidden="true" className="ml-1.5">→</span>
                        </Link>
                    </div>
                </div>
                <ul className="mt-4 grid gap-4 md:mt-5 md:grid-cols-3 md:gap-5">
                    {services.map(({ icon: Icon, ...s }) => (
                        <li key={s.href} className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-lg sm:p-6">
                            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-navy text-cyan-200">
                                <Icon aria-hidden="true" className="h-6 w-6" />
                            </span>
                            <p className="mt-4 text-sm font-semibold text-blue-700">{s.outcome}</p>
                            <h3 className="mt-1 text-xl font-bold leading-snug tracking-tight text-navy md:min-h-[3.5rem]">{s.title}</h3>
                            <ul className="my-4 space-y-2 border-t border-slate-100 pt-4 text-sm text-slate-700">
                                {s.points.map((p) => (
                                    <li key={p} className="flex gap-2.5">
                                        <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-600" />
                                        {p}
                                    </li>
                                ))}
                            </ul>
                            <Link href={s.href} className={`${textLink} ${focusOnLight} mt-auto self-start text-blue-700`}>
                                {s.cta} <span aria-hidden="true">→</span>
                            </Link>
                        </li>
                    ))}
                </ul>
                <p className="mt-6 flex flex-wrap items-center gap-x-6 text-slate-600">
                    <span className="text-sm">Also:</span>
                    <Link href="/services/document-workflow-automation" className={`${textLink} ${focusOnLight} text-navy`}>
                        Document &amp; workflow automation
                    </Link>
                </p>
            </div>
        </section>
    );
}
