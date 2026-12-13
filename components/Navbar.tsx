'use client'

import { useState, useRef, useEffect } from 'react';
import Link from "next/link"
import { usePathname } from 'next/navigation';
import { FiMenu, FiX } from "react-icons/fi";
import { motion, useScroll, useMotionValueEvent } from "framer-motion";

// Yeni alt component'leri import ediyoruz
import DesktopNav from './DesktopNav';
import MobileNav from './MobileNav';
import { NAV_CTA } from '@/lib/navLinks';

export default function Navbar() {
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    // The homepage and /ai-receptionist open on a dark hero, so the bar becomes dark glass there; inner pages keep the light bar.
    const pathname = usePathname();
    const dark = pathname === '/' || pathname === '/ai-receptionist';
    
    // Küçülme ve gizlenme state'leri
    const [isShrunk, setIsShrunk] = useState(false);
    const [isHidden, setIsHidden] = useState(false);
    
    // Mobile menu open: lock page scroll, close on Escape, route change, or when resizing up to the desktop nav
    useEffect(() => {
        if (!isMobileMenuOpen) return;
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setIsMobileMenuOpen(false);
        const mq = window.matchMedia('(min-width: 768px)');
        const onMq = () => mq.matches && setIsMobileMenuOpen(false);
        window.addEventListener('keydown', onKey);
        mq.addEventListener('change', onMq);
        return () => {
            document.body.style.overflow = prevOverflow;
            window.removeEventListener('keydown', onKey);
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
        <motion.nav
            className={`fixed top-0 left-0 w-full backdrop-blur-md border-b z-50 transition-colors duration-300 ${
                dark
                    ? isShrunk ? 'bg-[#060913]/85 border-white/10' : 'bg-[#060913]/40 border-white/5'
                    : 'bg-white/80 border-slate-200/80'
            }`}
            // Animasyonu state'lere göre yönetiyoruz
            animate={{ 
                y: isHidden ? -100 : 0,
                height: isShrunk ? '4rem' : '5rem' // 64px veya 80px
            }}
            transition={{ type: 'spring', stiffness: 200, damping: 25 }}
        >
            <div className="w-full h-full px-4 flex justify-between items-center">
                {/* Logo */}
                <Link href="/" className="flex min-h-[44px] items-center">
                    <span aria-hidden="true" className="mr-3 inline-block h-3 w-3 rounded-[3px] bg-[#2563EB]" />
                    <span className={`text-lg font-bold uppercase tracking-tight ${dark ? 'text-white' : 'text-slate-900'}`}>ALTIQDESIGN</span>
                </Link>

                {/* MASAÜSTÜ NAV COMPONENT'İ */}
                <DesktopNav dark={dark} />

                {/* Mobile: compact primary CTA + menu button */}
                <div className="flex items-center gap-1 md:hidden">
                    <Link
                        href={NAV_CTA.href}
                        className={`inline-flex min-h-[44px] items-center whitespace-nowrap rounded-full px-3.5 text-sm font-semibold ${dark ? 'bg-white text-slate-900' : 'bg-slate-900 text-white'}`}
                    >
                        {NAV_CTA.label}
                    </Link>
                    <button
                        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                        className={`flex h-11 w-11 items-center justify-center focus:outline-none ${dark ? 'text-white' : 'text-ink'}`}
                        aria-label="Toggle menu"
                        aria-expanded={isMobileMenuOpen}
                    >
                        {isMobileMenuOpen ? <FiX size={26} /> : <FiMenu size={26} />}
                    </button>
                </div>
            </div>

            {/* MOBİL NAV COMPONENT'İ */}
            <MobileNav 
                dark={dark}
                isOpen={isMobileMenuOpen}
                closeMenu={() => setIsMobileMenuOpen(false)}
            />
        </motion.nav>
    );
}