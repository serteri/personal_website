import Link from 'next/link';
import { eyebrow, focusOnLight, h2, textLink, wrap } from './ui';

const services = [
    {
        title: 'Web Design & Customer Acquisition',
        text: 'A fast, mobile-first website that helps customers find you, understand what you do and send an enquiry.',
        points: ['New websites and redesigns', 'Local SEO foundations', 'Enquiry and booking forms'],
        href: '/services/conversion-websites',
        cta: 'Web design services',
    },
    {
        title: 'AI Receptionist & Lead Automation',
        text: 'A 24/7 AI voice and chat receptionist that answers the calls you can’t and sends you the job details.',
        points: ['Answers calls and website chat', 'Captures job, suburb and urgency', 'Live demo you can try'],
        href: '/ai-receptionist',
        cta: 'AI Receptionist details',
    },
    {
        title: 'Custom Software & Business Automation',
        text: 'Web apps, internal tools and document workflows that replace spreadsheets and re-typing.',
        points: ['Web apps and SaaS products', 'Internal tools and dashboards', 'Document and workflow automation'],
        href: '/services/mvp-saas-engineering',
        cta: 'Software services',
    },
];

export default function Services() {
    return (
        <section id="services" className="scroll-mt-20 bg-white px-4 pb-16 pt-10 sm:px-6 md:pb-20 md:pt-12">
            <div className={wrap}>
                <p className={`${eyebrow} text-blue-700`}>Services</p>
                <h2 className={`${h2} mt-2 text-navy`}>Three things, done properly</h2>
                <ul className="mt-6 grid gap-4 md:grid-cols-3">
                    {services.map((s) => (
                        <li key={s.href} className="flex flex-col rounded-xl border border-slate-200 p-5 sm:p-6">
                            <h3 className="text-xl font-semibold leading-snug tracking-tight text-navy md:min-h-[3.5rem]">{s.title}</h3>
                            <p className="mt-3 leading-relaxed text-slate-600">{s.text}</p>
                            <ul className="mb-6 mt-5 hidden space-y-2 border-t border-slate-100 pt-5 text-sm text-slate-700 sm:block">
                                {s.points.map((p) => (
                                    <li key={p} className="flex gap-2.5">
                                        <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-600" />
                                        {p}
                                    </li>
                                ))}
                            </ul>
                            <Link href={s.href} className={`${textLink} ${focusOnLight} mt-auto self-start pt-2 text-blue-700 sm:pt-0`}>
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
                    <Link href="/services/ai-app-rescue" className={`${textLink} ${focusOnLight} text-navy`}>
                        AI-app rescue &amp; hardening
                    </Link>
                </p>
            </div>
        </section>
    );
}
