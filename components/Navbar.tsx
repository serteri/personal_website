'use client'

import { useState, useRef, useEffect } from 'react';
import Link from "next/link"
import Image from "next/image"
import { usePathname } from 'next/navigation';
import { FiMenu, FiX } from "react-icons/fi";
import { motion, MotionConfig, useScroll, useMotionValueEvent } from "framer-motion";

// Yeni alt component'leri import ediyoruz
import DesktopNav from './DesktopNav';
import MobileNav from './MobileNav';
import { NAV_CTA } from '@/lib/navLinks';
import { LOGO } from '@/lib/brand';

export default function Navbar() {
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const pathname = usePathname();
    const toggleRef = useRef<HTMLButtonElement>(null);
    
    // Küçülme ve gizlenme state'leri
    const [isShrunk, setIsShrunk] = useState(false);
    const [isHidden, setIsHidden] = useState(false);
    
    // Mobile menu open: lock page scroll, close on Escape, route change, or when resizing up to the desktop nav
    useEffect(() => {
        if (!isMobileMenuOpen) return;
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        const onKey = (e: KeyboardEvent) => {
            if (e.key !== 'Escape') return;
            setIsMobileMenuOpen(false);
            toggleRef.current?.focus();
        };
        const mq = window.matchMedia('(min-width: 768px)');
        const onMq = () => mq.matches && setIsMobileMenuOpen(false);
        // A page restored by the Back button must not come back with the menu open
        const onPageShow = () => setIsMobileMenuOpen(false);
        window.addEventListener('pageshow', onPageShow);
        window.addEventListener('keydown', onKey);
        mq.addEventListener('change', onMq);
        return () => {
            document.body.style.overflow = prevOverflow;
            window.removeEventListener('keydown', onKey);
            window.removeEventListener('pageshow', onPageShow);
            mq.removeEventListener('change', onMq);
        };
    }, [isMobileMenuOpen]);

    useEffect(() => {
        setIsMobileMenuOpen(false);
    }, [pathname]);

    // Scroll durduğunda göstermek için zamanlayıcı
    const hideTimeoutRef = useRef<NodeJS.Timeout | null>(null);
    
    // Framer Motion hook'ları
    const { scrollY } = useScroll();

    // --- TÜM SCROLL MANTIĞINI BİRLEŞTİREN MODERN YÖNTEM ---
    useMotionValueEvent(scrollY, "change", (latest) => {
        const previous = scrollY.getPrevious() || 0;

        
        // 1. Navbar'ı küçültme/büyütme mantığı
        setIsShrunk(latest > 50);
        
        // 2. Gizleme/gösterme mantığı
        if (latest > previous && latest > 200) { // Aşağı scroll yaparken gizle
            setIsHidden(true);
        } else { // Yukarı scroll yaparken göster
            setIsHidden(false);
        }

        // 3. Scroll durunca gösterme mantığı
        if (hideTimeoutRef.current) {
            clearTimeout(hideTimeoutRef.current);
        }
        hideTimeoutRef.current = setTimeout(() => {
            setIsHidden(false);
        }, 300); // 300ms scroll edilmezse navbar geri gelsin
    });

    return (
        // reducedMotion="user" drops the slide animations for people who ask for less motion
        <MotionConfig reducedMotion="user">
            <motion.nav
                className={`fixed top-0 left-0 w-full backdrop-blur-md border-b z-50 transition-colors duration-200 ${isShrunk ? 'bg-white/90 border-neutral-200' : 'bg-white/75 border-neutral-200/70'}`}
                // Animasyonu state'lere göre yönetiyoruz
                animate={{ 
                    y: isHidden ? -100 : 0,
                    height: isShrunk ? '4rem' : '5rem' // 64px veya 80px
                }}
                transition={{ type: 'spring', stiffness: 200, damping: 25 }}
            >
                <div className="mx-auto flex h-full w-full max-w-[75rem] items-center justify-between px-3 min-[360px]:px-4 sm:px-6">
                    {/* Logo */}
                    <Link href="/" className="flex min-h-[44px] shrink-0 items-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600">
                        <Image {...LOGO} unoptimized priority className="h-5 w-auto min-[360px]:h-[22px] min-[390px]:h-6 md:h-[30px] lg:h-8" />
                    </Link>

                    {/* MASAÜSTÜ NAV COMPONENT'İ */}
                    <DesktopNav navHidden={isHidden} />

                    {/* Mobile: compact primary CTA + menu button */}
                    <div className="flex items-center gap-1 md:hidden">
                        <Link
                            href={NAV_CTA.href}
                            className="inline-flex min-h-[44px] items-center whitespace-nowrap rounded-lg bg-blue-600 px-2.5 min-[360px]:px-3.5 text-sm font-medium text-white transition-colors duration-150 hover:bg-blue-700"
                        >
                            {NAV_CTA.label}
                        </Link>
                        <button
                            ref={toggleRef}
                            type="button"
                            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                            className="flex h-11 w-11 items-center justify-center text-neutral-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600"
                            aria-label="Toggle menu"
                            aria-expanded={isMobileMenuOpen}
                        >
                            {isMobileMenuOpen ? <FiX size={26} /> : <FiMenu size={26} />}
                        </button>
                    </div>
                </div>

                {/* MOBİL NAV COMPONENT'İ */}
                <MobileNav 
                    isOpen={isMobileMenuOpen}
                    closeMenu={() => setIsMobileMenuOpen(false)}
                />
            </motion.nav>
        </MotionConfig>
    );
}