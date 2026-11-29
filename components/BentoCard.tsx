'use client'

import { useRef, type MouseEvent, type ReactNode } from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion'

// Spring hover physics + a light magnetic pull and a cursor-following spotlight for the "What we do" bento cards.
export default function BentoCard({ children, className = '' }: { children: ReactNode; className?: string }) {
    const reduce = useReducedMotion()
    const ref = useRef<HTMLDivElement>(null)
    const x = useMotionValue(0)
    const y = useMotionValue(0)
    const sx = useSpring(x, { stiffness: 320, damping: 20, mass: 0.5 })
    const sy = useSpring(y, { stiffness: 320, damping: 20, mass: 0.5 })

    const onMove = (e: MouseEvent<HTMLDivElement>) => {
        const el = ref.current
        if (!el || reduce) return
        const r = el.getBoundingClientRect()
        const px = e.clientX - r.left
        const py = e.clientY - r.top
        el.style.setProperty('--mx', `${px}px`)
        el.style.setProperty('--my', `${py}px`)
        x.set((px / r.width - 0.5) * 14) // magnetic pull, max 7px each way
        y.set(-8 + (py / r.height - 0.5) * 14) // lift + pull
    }
    const onLeave = () => {
        x.set(0)
        y.set(0)
    }

    return (
        <motion.div
            ref={ref}
            onMouseMove={onMove}
            onMouseLeave={onLeave}
            style={reduce ? undefined : { x: sx, y: sy }}
            whileHover={reduce ? undefined : { scale: 1.02 }}
            transition={{ type: 'spring', stiffness: 300, damping: 22 }}
            className={`group/bento relative ${className}`}
        >
            {children}
            {!reduce && (
                <>
                    {/* Outer halo */}
                    <div aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-3xl opacity-0 shadow-[0_0_60px_-8px_rgba(96,165,250,0.55)] transition-opacity duration-300 group-hover/bento:opacity-100" />
                    {/* Soft interior glow that follows the cursor */}
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 rounded-3xl opacity-0 transition-opacity duration-300 group-hover/bento:opacity-100"
                        style={{ background: 'radial-gradient(340px circle at var(--mx, 50%) var(--my, 50%), rgba(96,165,250,0.22), transparent 70%)' }}
                    />
                    {/* Crisp 1px spotlight border: a cursor-centred gradient masked down to the border ring */}
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 rounded-3xl p-px opacity-0 transition-opacity duration-300 group-hover/bento:opacity-100"
                        style={{
                            background: 'radial-gradient(240px circle at var(--mx, 50%) var(--my, 50%), rgba(191,219,254,1), rgba(96,165,250,0.6) 45%, transparent 72%)',
                            WebkitMask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
                            WebkitMaskComposite: 'xor',
                            mask: 'linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)',
                        }}
                    />
                </>
            )}
        </motion.div>
    )
}
