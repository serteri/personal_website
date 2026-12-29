'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import ServiceIcon from './ServiceIcon';
import { NAV_CTA, NAV_LINKS, SERVICE_LINKS } from '@/lib/navLinks';

interface MobileNavProps {
    isOpen: boolean;
    closeMenu: () => void;
}

export default function MobileNav({ isOpen, closeMenu }: MobileNavProps) {
    const pathname = usePathname();
    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    key="mobile-backdrop"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.15 }}
                    onClick={closeMenu}
                    aria-hidden="true"
                    // absolute (not fixed): the navbar's backdrop-filter makes it the containing block
                    className="absolute left-0 top-full z-30 h-[100dvh] w-full bg-neutral-950/40 md:hidden"
                />
            )}
            {isOpen && (
                <motion.div
                    key="mobile-menu"
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.18, ease: 'easeOut' }}
                    className="absolute top-full left-0 z-40 w-full border-b border-neutral-200 max-h-[calc(100dvh-5rem)] overflow-y-auto bg-white text-neutral-950 md:hidden"
                >
                    <ul className="px-4 py-2">
                        {NAV_LINKS.map((l) => (
                            <li key={l.href} className="border-b border-neutral-200 last:border-b-0">
                                <Link
                                    href={l.href}
                                    aria-current={pathname === l.href ? 'page' : undefined}
                                    className="flex min-h-[56px] items-center gap-2 text-lg font-medium tracking-tight focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600"
                                    onClick={closeMenu}
                                >
                                    {l.label}
                                </Link>
                                {l.href === '/what-we-do' && (
                                    <ul className="pb-2">
                                        {SERVICE_LINKS.map((s) => {
                                            const active = pathname === s.href;
                                            return (
                                                <li key={s.href}>
                                                    <Link
                                                        href={s.href}
                                                        onClick={closeMenu}
                                                        aria-current={active ? 'page' : undefined}
                                                        className={`group flex min-h-[48px] items-center gap-3 min-[360px]:min-h-[56px] rounded-lg px-2 py-2 transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600 motion-reduce:transition-none ${active ? 'bg-blue-50' : 'active:bg-slate-100'}`}
                                                    >
                                                        <ServiceIcon href={s.href} active={active} />
                                                        <span className="min-w-0">
                                                            <span className={`block text-base font-medium ${active ? 'text-blue-700' : 'text-neutral-950'}`}>{s.label}</span>
                                                            <span className="hidden text-sm leading-5 text-neutral-600 min-[360px]:block">{s.description}</span>
                                                        </span>
                                                    </Link>
                                                </li>
                                            );
                                        })}
                                    </ul>
                                )}
                            </li>
                        ))}
                        <li className="py-4">
                            <Link
                                href={NAV_CTA.href}
                                className="inline-flex min-h-[48px] w-full items-center justify-center rounded-lg bg-blue-600 px-8 text-base font-medium text-white transition duration-150 hover:bg-blue-700 active:scale-[0.98] motion-reduce:transform-none motion-reduce:transition-none"
                                onClick={closeMenu}
                            >
                                {NAV_CTA.label}
                            </Link>
                        </li>
                    </ul>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
