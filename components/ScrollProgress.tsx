'use client'

import { motion, useReducedMotion, useScroll, useSpring } from 'framer-motion'

// 2px page-scroll progress bar fixed to the top of the viewport.
export default function ScrollProgress() {
    const reduce = useReducedMotion()
    const { scrollYProgress } = useScroll()
    const smooth = useSpring(scrollYProgress, { stiffness: 140, damping: 32, restDelta: 0.001 })
    return (
        <motion.div
            aria-hidden="true"
            style={{ scaleX: reduce ? scrollYProgress : smooth }}
            className="fixed inset-x-0 top-0 z-[60] h-0.5 origin-left bg-gradient-to-r from-blue-500 via-blue-400 to-indigo-400"
        />
    )
}
