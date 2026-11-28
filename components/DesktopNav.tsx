'use client';

import Link from 'next/link';
import { NAV_CTA, NAV_LINKS } from '@/lib/navLinks';

export default function DesktopNav() {
    return (
        <ul className="hidden md:flex items-center space-x-7">
            {NAV_LINKS.map((l) => (
                <li key={l.href}>
                    <Link
                        href={l.href}
                        className={
                            'highlight' in l && l.highlight
                                ? 'rounded-full bg-blue-50 px-3.5 py-1.5 text-sm font-semibold text-blue-700 transition-colors hover:bg-blue-100'
                                : 'text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors'
                        }
                    >
                        {l.label}
                    </Link>
                </li>
            ))}
            <li>
                <Link
                    href={NAV_CTA.href}
                    className="inline-flex items-center rounded-full bg-slate-900 px-5 py-2 text-sm font-semibold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-slate-800 hover:shadow-md"
                >
                    {NAV_CTA.label}
                </Link>
            </li>
        </ul>
    );
}
