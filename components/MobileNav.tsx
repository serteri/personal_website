'use client';

import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { NAV_CTA, NAV_LINKS } from '@/lib/navLinks';

interface MobileNavProps {
    isOpen: boolean;
    closeMenu: () => void;
    dark?: boolean;
}

const mobileMenuAnim = {
    initial: { opacity: 0, y: -20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -20 },
    transition: { duration: 0.3, ease: "easeInOut" }
};

export default function MobileNav({ isOpen, closeMenu, dark = false }: MobileNavProps) {
    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    key="mobile-backdrop"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    onClick={closeMenu}
                    aria-hidden="true"
                    // absolute (not fixed): the navbar's transform/backdrop-filter makes it the containing block
                    className="absolute left-0 top-full z-30 h-[100dvh] w-full bg-black/50 md:hidden"
                />
            )}
            {isOpen && (
                <motion.div
                    key="mobile-menu"
                    variants={mobileMenuAnim}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                    className={`absolute top-full left-0 w-full border-b z-40 md:hidden ${dark ? 'bg-[#060913]/95 backdrop-blur-md border-white/10 text-white' : 'bg-white border-slate-200/80 text-slate-900'}`}
                >
                    <ul className="flex flex-col items-center py-6 space-y-4">
                        {NAV_LINKS.map((l) => (
                            <li key={l.href}>
                                <Link
                                    href={l.href}
                                    className={
                                        'highlight' in l && l.highlight
                                            ? `inline-flex items-center gap-2.5 rounded-full border px-6 py-3 text-base font-semibold ${
                                                  dark
                                                      ? 'border-blue-400/40 bg-blue-500/10 text-white shadow-[0_0_22px_-4px_rgba(96,165,250,0.55)]'
                                                      : 'border-blue-500/30 bg-blue-50 text-blue-700'
                                              }`
                                            : `block py-3 text-base font-medium ${dark ? 'hover:text-blue-300' : 'hover:text-blue-600'}`
                                    }
                                    onClick={closeMenu}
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
                                className={`inline-flex items-center rounded-full px-8 py-3 text-base font-semibold ${dark ? 'bg-white text-slate-900' : 'bg-slate-900 text-white'}`}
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
