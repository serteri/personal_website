'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'

// Lightweight scroll reveal: fade + 12px upward slide when the element enters the viewport.
// Content is fully visible on the server / without JS / with prefers-reduced-motion, and anything already on
// screen at load stays put (no flash), so it never hurts LCP or accessibility.
export default function Reveal({ children, delay = 0, className = '' }: { children: ReactNode; delay?: number; className?: string }) {
    const ref = useRef<HTMLDivElement>(null)
    const [hidden, setHidden] = useState(false)

    useEffect(() => {
        const el = ref.current
        if (!el || typeof IntersectionObserver === 'undefined') return
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
        if (el.getBoundingClientRect().top < window.innerHeight * 0.92) return // already in view
        setHidden(true)
        const io = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setHidden(false)
                    io.disconnect()
                }
            },
            { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }
        )
        io.observe(el)
        return () => io.disconnect()
    }, [])

    return (
        <div
            ref={ref}
            className={`transition duration-700 ease-out ${hidden ? 'translate-y-3 opacity-0' : 'translate-y-0 opacity-100'} ${className}`}
            style={{ transitionDelay: hidden ? '0ms' : `${delay}ms` }}
        >
            {children}
        </div>
    )
}
