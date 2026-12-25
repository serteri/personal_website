'use client';

import Link from 'next/link';
import { NAV_CTA, NAV_LINKS, SERVICE_LINKS } from '@/lib/navLinks';

const focus = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600';

export default function DesktopNav() {
    return (
        <ul className="hidden md:flex items-center space-x-7">
            {NAV_LINKS.map((l) => (
                <li key={l.href} className={l.href === '/what-we-do' ? 'group relative' : undefined}>
                    <Link
                        href={l.href}
                        className={
                            'highlight' in l && l.highlight
                                ? `inline-flex min-h-[44px] items-center gap-2 rounded-full border border-neutral-300 px-3.5 text-sm font-medium text-neutral-950 transition-colors duration-150 hover:border-neutral-950 ${focus}`
                                : `inline-flex min-h-[44px] items-center text-sm font-medium text-neutral-600 transition-colors duration-150 hover:text-neutral-950 ${focus}`
                        }
                    >
                        {'highlight' in l && l.highlight && <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />}
                        {l.label}
                    </Link>
                    {l.href === '/what-we-do' && (
                        // Opens on hover and keyboard focus; the parent link still works on touch screens.
                        <ul className="invisible absolute left-0 top-full w-72 rounded-lg border border-neutral-200 bg-white p-2 shadow-lg group-focus-within:visible group-hover:visible">
                            {SERVICE_LINKS.map((s) => (
                                <li key={s.href}>
                                    <Link href={s.href} className={`flex min-h-[44px] items-center rounded px-3 text-sm text-neutral-700 hover:bg-stone-50 hover:text-neutral-950 ${focus}`}>
                                        {s.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    )}
                </li>
            ))}
            <li>
                <Link
                    href={NAV_CTA.href}
                    className={`inline-flex min-h-[44px] items-center rounded-full bg-blue-600 px-5 text-sm font-medium text-white transition-colors duration-150 hover:bg-blue-700 ${focus}`}
                >
                    {NAV_CTA.label}
                </Link>
            </li>
        </ul>
    );
}
