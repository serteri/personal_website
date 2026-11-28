'use client';

import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { NAV_CTA, NAV_LINKS } from '@/lib/navLinks';

interface MobileNavProps {
    isOpen: boolean;
    closeMenu: () => void;
}

const mobileMenuAnim = {
    initial: { opacity: 0, y: -20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -20 },
    transition: { duration: 0.3, ease: "easeInOut" }
};

export default function MobileNav({ isOpen, closeMenu }: MobileNavProps) {
    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    key="mobile-menu"
                    variants={mobileMenuAnim}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                    className="absolute top-full left-0 w-full bg-white border-b border-slate-200/80 text-slate-900 z-40 md:hidden"
                >
                    <ul className="flex flex-col items-center py-6 space-y-4">
                        {NAV_LINKS.map((l) => (
                            <li key={l.href}>
                                <Link
                                    href={l.href}
                                    className={`block py-3 text-base hover:text-blue-600 ${'highlight' in l && l.highlight ? 'font-semibold text-blue-600' : 'font-medium'}`}
                                    onClick={closeMenu}
                                >
                                    {l.label}
                                </Link>
                            </li>
                        ))}
                        <li>
                            <Link
                                href={NAV_CTA.href}
                                className="inline-flex items-center rounded-full bg-slate-900 px-8 py-3 text-base font-semibold text-white"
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
