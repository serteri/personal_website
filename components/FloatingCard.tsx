'use client'

import type { ReactNode } from 'react'
import { motion, useReducedMotion } from 'framer-motion'

// Slow continuous float for the hero card; static with prefers-reduced-motion.
export default function FloatingCard({ children }: { children: ReactNode }) {
    const reduce = useReducedMotion()
    return (
        <motion.div
            animate={reduce ? undefined : { y: [0, -9, 0] }}
            transition={reduce ? undefined : { duration: 6.5, repeat: Infinity, ease: 'easeInOut' }}
        >
            {children}
        </motion.div>
    )
}
