'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'

// Cinematic scroll-linked tilt: the block settles from a slight 3D perspective (rotateX 8deg -> 0, scale .95 -> 1)
// as it scrolls into view. Desktop only (>= 1024px) and off for prefers-reduced-motion; no scroll-jacking.
export default function ScrollTilt({
    children,
    className = '',
    from = 8,
    rotateY = 0,
}: {
    children: ReactNode
    className?: string
    from?: number
    rotateY?: number
}) {
    const ref = useRef<HTMLDivElement>(null)
    const reduce = useReducedMotion()
    const [desktop, setDesktop] = useState(false)
    useEffect(() => {
        const mq = window.matchMedia('(min-width: 1024px)')
        setDesktop(mq.matches)
        const on = () => setDesktop(mq.matches)
        mq.addEventListener('change', on)
        return () => mq.removeEventListener('change', on)
    }, [])

    const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'center center'] })
    const rotateX = useTransform(scrollYProgress, [0, 1], [from, 0])
    const scale = useTransform(scrollYProgress, [0, 1], [0.95, 1])
    const on = desktop && !reduce

    return (
        <div ref={ref} className={className} style={{ perspective: 1200 }}>
            <motion.div style={on ? { rotateX, scale, rotateY, transformOrigin: '50% 100%' } : undefined} className="will-change-transform">
                {children}
            </motion.div>
        </div>
    )
}
