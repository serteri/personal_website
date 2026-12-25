import Link from 'next/link';
import { focusOnDark, h2, primaryButton, section, textLink, wrap } from './ui';

export default function FinalCta() {
    return (
        <section className={`${section} bg-navy text-white`}>
            <div className={`${wrap} flex flex-col gap-8 md:flex-row md:items-center md:justify-between`}>
                <div>
                    <h2 className={`${h2} max-w-2xl`}>Tell us what you want your business to do better.</h2>
                    <p className="mt-3 text-slate-300">A free 20-minute call. Based in Brisbane, Australia.</p>
                </div>
                <div className="flex shrink-0 flex-col items-stretch gap-1 md:items-center">
                    <Link href="/booking" className={`${primaryButton} ${focusOnDark}`}>
                        Book a Call
                    </Link>
                    <Link href="/contact" className={`${textLink} ${focusOnDark} justify-center text-slate-300`}>
                        or send an enquiry
                    </Link>
                </div>
            </div>
        </section>
    );
}
