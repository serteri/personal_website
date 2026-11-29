'use client'

import { useId } from 'react'
import { motion, useReducedMotion } from 'framer-motion'

// Live-drawing accent line (SVG pathLength 0 -> 1 when scrolled into view).
export default function DrawLine({ delay = 0, className = '' }: { delay?: number; className?: string }) {
    const reduce = useReducedMotion()
    const id = useId()
    return (
        <svg viewBox="0 0 100 4" preserveAspectRatio="none" className={`h-1 w-full ${className}`} aria-hidden="true" fill="none">
            <defs>
                <linearGradient id={id} x1="0" x2="1">
                    <stop offset="0" stopColor="#2563eb" />
                    <stop offset="1" stopColor="#818cf8" />
                </linearGradient>
            </defs>
            <motion.path
                d="M0 2 H100"
                stroke={`url(#${id})`}
                strokeWidth="3"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
                initial={reduce ? false : { pathLength: 0 }}
                whileInView={{ pathLength: 1 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 1.1, delay, ease: [0.22, 1, 0.36, 1] }}
            />
        </svg>
    )
}
