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
                                    ? 'inline-flex min-h-[44px] items-center gap-2 rounded-full border border-blue-400/40 bg-blue-500/10 px-3.5 py-1.5 text-sm font-semibold text-white shadow-[0_0_22px_-4px_rgba(96,165,250,0.55)] transition-all hover:bg-blue-500/20 hover:shadow-[0_0_28px_-2px_rgba(96,165,250,0.7)]'
                                    : 'inline-flex min-h-[44px] items-center gap-2 rounded-full border border-blue-500/30 bg-blue-50 px-3.5 py-1.5 text-sm font-semibold text-blue-700 shadow-[0_0_18px_-6px_rgba(37,99,235,0.45)] transition-colors hover:bg-blue-100'
                                : dark
                                  ? 'inline-flex min-h-[44px] items-center text-sm font-medium text-slate-300 hover:text-white transition-colors'
                                  : 'inline-flex min-h-[44px] items-center text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors'
                        }
                    >
                        {'highlight' in l && l.highlight && (
                            <span className="relative flex h-2 w-2" aria-hidden="true">
                                <span className="absolute inline-flex h-full w-full animate-pulse rounded-full bg-emerald-400 opacity-70 motion-reduce:animate-none" />
                                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                            </span>
                        )}
                        {l.label}
                    </Link>
                </li>
            ))}
            <li>
                <Link
                    href={NAV_CTA.href}
                    className={`inline-flex min-h-[44px] items-center rounded-full px-5 py-2 text-sm font-semibold shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md ${dark ? 'bg-white text-slate-900 hover:bg-slate-200' : 'bg-slate-900 text-white hover:bg-slate-800'}`}
                >
                    {NAV_CTA.label}
                </Link>
            </li>
        </ul>
    );
}
