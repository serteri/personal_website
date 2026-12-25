'use client';

import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { NAV_CTA, NAV_LINKS, SERVICE_LINKS } from '@/lib/navLinks';

interface MobileNavProps {
    isOpen: boolean;
    closeMenu: () => void;
}

export default function MobileNav({ isOpen, closeMenu }: MobileNavProps) {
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
                    transition={{ duration: 0.15, ease: 'easeOut' }}
                    className="absolute top-full left-0 z-40 w-full border-b border-neutral-200 max-h-[calc(100dvh-5rem)] overflow-y-auto bg-white text-neutral-950 md:hidden"
                >
                    <ul className="px-4 py-2">
                        {NAV_LINKS.map((l) => (
                            <li key={l.href} className="border-b border-neutral-200 last:border-b-0">
                                <Link
                                    href={l.href}
                                    className="flex min-h-[56px] items-center gap-2 text-lg font-medium tracking-tight focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600"
                                    onClick={closeMenu}
                                >
                                    {'highlight' in l && l.highlight && <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />}
                                    {l.label}
                                </Link>
                                {l.href === '/what-we-do' && (
                                    <ul className="pb-2 pl-4">
                                        {SERVICE_LINKS.map((s) => (
                                            <li key={s.href}>
                                                <Link href={s.href} onClick={closeMenu} className="flex min-h-[44px] items-center text-base text-neutral-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600">
                                                    {s.label}
                                                </Link>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </li>
                        ))}
                        <li className="py-4">
                            <Link
                                href={NAV_CTA.href}
                                className="inline-flex min-h-[48px] w-full items-center justify-center rounded-full bg-blue-600 px-8 text-base font-medium text-white transition-colors duration-150 hover:bg-blue-700"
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
