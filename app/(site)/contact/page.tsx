import { pageMetadata } from '@/lib/seo';
import type { Metadata } from 'next';
import Link from 'next/link';
import ContactForm from '@/components/ContactForm';
import { BUSINESS_HOURS_LABEL } from '@/lib/slots';

export const metadata: Metadata = pageMetadata({
    title: 'Contact Altiq Design, Albion Brisbane',
    description:
        'Send an enquiry about web design, custom software, business automation or an AI receptionist. Albion, Brisbane. Call 0432 672 696.',
    path: '/contact',
});

const EMAIL = 'serter@altiqdesign.com';

export default function ContactPage() {
    return (
        <main className="min-h-screen bg-stone-50 px-4 py-16 sm:py-20">
            <div className="mx-auto max-w-5xl">
                <h1 className="text-4xl font-bold tracking-tight text-neutral-900 sm:text-5xl">Contact us</h1>
                <p className="mt-4 max-w-2xl text-lg text-neutral-600">
                    Have a project in mind or a question about the AI receptionist? Send a message and we’ll reply by email, usually within one business day.
                </p>

                <div className="mt-10 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
                    <div className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm sm:p-8">
                        <ContactForm />
                    </div>

                    <aside className="space-y-6">
                        <div className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm">
                            <h2 className="text-sm font-semibold uppercase tracking-wider text-neutral-500">Direct contact</h2>
                            <dl className="mt-4 space-y-4 text-sm">
                                <div>
                                    <dt className="text-neutral-500">Email</dt>
                                    <dd className="mt-0.5 font-medium text-neutral-900"><a href={`mailto:${EMAIL}`} className="hover:text-blue-600">{EMAIL}</a></dd>
                                </div>
                                <div>
                                    <dt className="text-neutral-500">Phone</dt>
                                    <dd className="mt-0.5 font-medium text-neutral-900"><a href="tel:+61432672696" className="hover:text-blue-600">0432 672 696</a></dd>
                                </div>
                                <div>
                                    <dt className="text-neutral-500">Location</dt>
                                    <dd className="mt-0.5 font-medium text-neutral-900">Albion, Brisbane QLD
                                        <span className="mt-1 block font-normal text-neutral-600">We meet clients at their business premises across Greater Brisbane, by appointment. We don’t have a walk-in shopfront.</span>
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-neutral-500">Business hours</dt>
                                    <dd className="mt-0.5 font-medium text-neutral-900">{BUSINESS_HOURS_LABEL.replace(' · ', ', ')}</dd>
                                </div>
                            </dl>
                        </div>
                        <p className="px-1 text-sm text-neutral-600">
                            Prefer to talk it through?{' '}
                            <Link href="/booking" className="font-semibold text-blue-600 hover:underline">Book a 20-minute call</Link>.
                        </p>
                    </aside>
                </div>
            </div>
        </main>
    );
}
