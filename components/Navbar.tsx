'use client'

import { useState, useRef } from 'react';
import Link from "next/link"
import { usePathname } from 'next/navigation';
import { FiMenu, FiX } from "react-icons/fi";
import { motion, useScroll, useMotionValueEvent } from "framer-motion";

// Yeni alt component'leri import ediyoruz
import DesktopNav from './DesktopNav';
import MobileNav from './MobileNav';

export default function Navbar() {
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    // The homepage and /ai-receptionist open on a dark hero, so the bar becomes dark glass there; inner pages keep the light bar.
    const pathname = usePathname();
    const dark = pathname === '/' || pathname === '/ai-receptionist';
    
    // Küçülme ve gizlenme state'leri
    const [isShrunk, setIsShrunk] = useState(false);
    const [isHidden, setIsHidden] = useState(false);
    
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
                <Link href="/" className="flex items-center">
                    <span aria-hidden="true" className="mr-3 inline-block h-3 w-3 rounded-[3px] bg-[#2563EB]" />
                    <span className={`text-lg font-bold uppercase tracking-tight ${dark ? 'text-white' : 'text-slate-900'}`}>ALTIQDESIGN</span>
                </Link>

                {/* MASAÜSTÜ NAV COMPONENT'İ */}
                <DesktopNav dark={dark} />

                {/* MOBİL MENÜ BUTONU */}
                <button
                    onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                    className={`md:hidden p-2 focus:outline-none ${dark ? 'text-white' : 'text-ink'}`}
                    aria-label="Toggle menu"
                >
                    {isMobileMenuOpen ? <FiX size={28} /> : <FiMenu size={28} />}
                </button>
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