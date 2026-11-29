'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'

type Offset = NonNullable<Parameters<typeof useScroll>[0]>['offset']

// Subtle scroll-linked depth (translateY + scale). Desktop-only (>= 1024px) and off for prefers-reduced-motion,
// so phones and reduced-motion users get a plain, static block with zero scroll work.
export default function Parallax({
    children,
    y = [0, 0],
    scale = [1, 1, 1],
    offset = ['start end', 'end start'],
    className = '',
}: {
    children: ReactNode
    y?: [number, number]
    scale?: [number, number, number]
    offset?: Offset
    className?: string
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

    const { scrollYProgress } = useScroll({ target: ref, offset })
    const yT = useTransform(scrollYProgress, [0, 1], y)
    const sT = useTransform(scrollYProgress, [0, 0.5, 1], scale)
    const active = desktop && !reduce

    return (
        <div ref={ref} className={className}>
            <motion.div style={active ? { y: yT, scale: sT } : undefined} className="will-change-transform">
                {children}
            </motion.div>
        </div>
    )
}
