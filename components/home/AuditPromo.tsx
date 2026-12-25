import Link from 'next/link';
import { focusOnLight, primaryButton, wrap } from './ui';

export default function AuditPromo() {
    return (
        <section id="free-audit" className="border-b border-slate-200 bg-white px-4 py-8 sm:px-6 md:py-10">
            <div className={`${wrap} flex flex-col gap-5 rounded-xl border border-blue-200 bg-blue-50 p-6 md:flex-row md:items-center md:justify-between md:p-8`}>
                <div>
                    <h2 className="text-2xl font-semibold tracking-tight text-navy">Free website audit</h2>
                    <p className="mt-2 max-w-2xl text-slate-700">
                        Check your site’s mobile speed, search basics, accessibility and enquiry paths, with practical fixes. No email address needed to see the results.
                    </p>
                </div>
                <Link href="/website-audit" prefetch={false} className={`${primaryButton} ${focusOnLight} shrink-0`}>
                    Audit My Website
                </Link>
            </div>
        </section>
    );
}
