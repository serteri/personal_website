'use client'

import { useEffect, useRef, useState } from 'react'
import { animate, useInView, useReducedMotion } from 'framer-motion'

// Smooth number counter: counts 0 -> `to` when scrolled into view (or immediately with `immediate`).
export default function CountUp({ to, pad = 0, duration = 1.2, immediate = false, className }: { to: number; pad?: number; duration?: number; immediate?: boolean; className?: string }) {
    const ref = useRef<HTMLSpanElement>(null)
    const inView = useInView(ref, { once: true, amount: 0.4 })
    const reduce = useReducedMotion()
    const [n, setN] = useState(reduce ? to : 0)

    useEffect(() => {
        if (reduce) {
            setN(to)
            return
        }
        if (!immediate && !inView) return
        const controls = animate(0, to, { duration, ease: [0.22, 1, 0.36, 1], onUpdate: (v) => setN(Math.round(v)) })
        return () => controls.stop()
    }, [inView, immediate, to, duration, reduce])

    return <span ref={ref} className={className}>{String(n).padStart(pad, '0')}</span>
}
