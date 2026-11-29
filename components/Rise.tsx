'use client'

import type { ReactNode } from 'react'
import { motion, useReducedMotion } from 'framer-motion'

type Tag = 'div' | 'li' | 'ul' | 'ol' | 'section'
const TAGS = { div: motion.div, li: motion.li, ul: motion.ul, ol: motion.ol, section: motion.section } as const

// Scroll entrance: clearly visible travel (y 48 -> 0, scale .94 -> 1, fade in, 0.7s) once the block is 15% in view.
// Pass an index-based `delay` (e.g. i * 0.1) to stagger siblings. With prefers-reduced-motion it simply shows.
// `data-rise` lets the <noscript> rule in the page keep content visible without JS.
export default function Rise({ children, className = '', delay = 0, as = 'div' }: { children: ReactNode; className?: string; delay?: number; as?: Tag }) {
    const reduce = useReducedMotion()
    const M = TAGS[as] as typeof motion.div
    return (
        <M
            data-rise
            className={className}
            initial={reduce ? false : { opacity: 0, y: 48, scale: 0.94 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
        >
            {children}
        </M>
    )
}
