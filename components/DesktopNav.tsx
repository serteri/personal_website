'use client';

import Link from 'next/link';
import { NAV_CTA, NAV_LINKS } from '@/lib/navLinks';

export default function DesktopNav({ dark = false }: { dark?: boolean }) {
    return (
        <ul className="hidden md:flex items-center space-x-7">
            {NAV_LINKS.map((l) => (
                <li key={l.href}>
                    <Link
                        href={l.href}
                        className={
                            'highlight' in l && l.highlight
                                ? dark
                                    ? 'rounded-full bg-blue-500/15 px-3.5 py-1.5 text-sm font-semibold text-blue-300 transition-colors hover:bg-blue-500/25'
                                    : 'rounded-full bg-blue-50 px-3.5 py-1.5 text-sm font-semibold text-blue-700 transition-colors hover:bg-blue-100'
                                : dark
                                  ? 'text-sm font-medium text-slate-300 hover:text-white transition-colors'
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
                    className={`inline-flex items-center rounded-full px-5 py-2 text-sm font-semibold shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md ${dark ? 'bg-white text-slate-900 hover:bg-slate-200' : 'bg-slate-900 text-white hover:bg-slate-800'}`}
                >
                    {NAV_CTA.label}
                </Link>
            </li>
        </ul>
    );
}
