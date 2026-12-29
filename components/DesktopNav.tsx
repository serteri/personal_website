'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { ArrowRight, ChevronDown } from 'lucide-react';
import ServiceIcon from './ServiceIcon';
import { NAV_CTA, NAV_LINKS, SERVICE_LINKS } from '@/lib/navLinks';

const focus = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600';
const top = `inline-flex min-h-[44px] items-center text-sm font-medium transition-colors duration-150 hover:text-neutral-950 active:text-blue-700 motion-reduce:transition-none ${focus}`;
const arrow = 'transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transform-none motion-reduce:transition-none';

/**
 * "Services" is a disclosure button: it opens and closes only on click, tap, Enter or Space.
 * No hover or focus-within rules, which is what left the menu stuck open on touch screens.
 */
function ServicesMenu({ navHidden }: { navHidden: boolean }) {
    const pathname = usePathname();
    const [open, setOpen] = useState(false);
    const root = useRef<HTMLLIElement>(null);
    const trigger = useRef<HTMLButtonElement>(null);
    const panelId = useId();
    const close = useCallback(() => setOpen(false), []);
    const inSection = pathname === '/what-we-do' || SERVICE_LINKS.some((s) => s.href === pathname);

    useEffect(close, [pathname, close]);
    useEffect(() => {
        if (navHidden) close();
    }, [navHidden, close]);

    useEffect(() => {
        if (!open) return;
        const onPointer = (e: PointerEvent) => {
            if (!root.current?.contains(e.target as Node)) close();
        };
        const onKey = (e: KeyboardEvent) => {
            if (e.key !== 'Escape') return;
            const hadFocus = root.current?.contains(document.activeElement);
            close();
            if (hadFocus) trigger.current?.focus();
        };
        const narrow = window.matchMedia('(max-width: 767px)');
        document.addEventListener('pointerdown', onPointer);
        document.addEventListener('keydown', onKey);
        window.addEventListener('pageshow', close);
        narrow.addEventListener('change', close);
        return () => {
            document.removeEventListener('pointerdown', onPointer);
            document.removeEventListener('keydown', onKey);
            window.removeEventListener('pageshow', close);
            narrow.removeEventListener('change', close);
        };
    }, [open, close]);

    return (
        <li
            ref={root}
            className="relative"
            // Tabbing out closes it. A null target (Safari does not focus tapped buttons) is left to the pointer handler.
            onBlur={(e) => {
                if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) close();
            }}
        >
            <button
                ref={trigger}
                type="button"
                aria-expanded={open}
                aria-controls={panelId}
                onClick={() => setOpen((v) => !v)}
                className={`${top} gap-1 ${open || inSection ? 'text-neutral-950' : 'text-neutral-600'}`}
            >
                Services
                <ChevronDown
                    aria-hidden="true"
                    size={16}
                    className={`transition-transform duration-200 motion-reduce:transition-none ${open ? 'rotate-180' : ''}`}
                />
            </button>

            {/* Always in the HTML so the service links stay crawlable; hidden links cannot be focused */}
            <div
                id={panelId}
                className={`absolute -left-4 top-full z-50 mt-2 w-[23rem] rounded-xl border border-neutral-200 bg-white p-2 shadow-xl duration-200 ease-out motion-reduce:transform-none motion-reduce:transition-none ${
                    // visibility is animated only on the way out, so the links are focusable the moment it opens
                    open
                        ? 'visible translate-y-0 opacity-100 transition-[opacity,transform]'
                        : 'pointer-events-none invisible -translate-y-1.5 opacity-0 transition-[opacity,transform,visibility]'
                }`}
            >
                <ul>
                    {SERVICE_LINKS.map((s) => {
                        const active = pathname === s.href;
                        return (
                            <li key={s.href}>
                                <Link
                                    href={s.href}
                                    onClick={close}
                                    aria-current={active ? 'page' : undefined}
                                    className={`group flex min-h-[56px] items-center gap-3 rounded-lg px-2.5 py-2 transition-colors duration-150 motion-reduce:transition-none ${focus} ${
                                        active ? 'bg-blue-50' : 'hover:bg-slate-50 active:bg-slate-100'
                                    }`}
                                >
                                    <ServiceIcon href={s.href} active={active} />
                                    <span className="min-w-0 flex-1">
                                        <span className={`block text-sm font-medium ${active ? 'text-blue-700' : 'text-neutral-950'}`}>{s.label}</span>
                                        <span className="block text-xs leading-5 text-neutral-600">{s.description}</span>
                                    </span>
                                    <ArrowRight aria-hidden="true" size={16} className={`shrink-0 text-blue-600 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 ${arrow}`} />
                                </Link>
                            </li>
                        );
                    })}
                </ul>
                <div className="mt-2 flex items-center justify-between gap-3 border-t border-neutral-200 px-2.5 pt-1">
                    <Link href="/what-we-do" onClick={close} className={`${top} text-neutral-600`}>
                        All services
                    </Link>
                    <Link href={NAV_CTA.href} onClick={close} className={`group ${top} gap-1 text-blue-700 hover:text-blue-800`}>
                        Book a free 20-minute call
                        <ArrowRight aria-hidden="true" size={16} className={arrow} />
                    </Link>
                </div>
            </div>
        </li>
    );
}

export default function DesktopNav({ navHidden }: { navHidden: boolean }) {
    const pathname = usePathname();
    return (
        <ul className="hidden md:flex items-center space-x-7">
            {NAV_LINKS.map((l) =>
                l.href === '/what-we-do' ? (
                    <ServicesMenu key={l.href} navHidden={navHidden} />
                ) : (
                    <li key={l.href}>
                        <Link href={l.href} aria-current={pathname === l.href ? 'page' : undefined} className={`${top} ${pathname === l.href ? 'text-neutral-950' : 'text-neutral-600'}`}>
                            {l.label}
                        </Link>
                    </li>
                ),
            )}
            <li>
                <Link
                    href={NAV_CTA.href}
                    className={`inline-flex min-h-[44px] items-center rounded-lg bg-blue-600 px-5 text-sm font-medium text-white transition duration-150 hover:bg-blue-700 active:scale-[0.97] motion-reduce:transform-none motion-reduce:transition-none ${focus}`}
                >
                    {NAV_CTA.label}
                </Link>
            </li>
        </ul>
    );
}
