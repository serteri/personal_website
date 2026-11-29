'use client'

import { useEffect, useRef } from 'react'

// Lightweight 2D-canvas "3D" scene: a perspective-projected, slowly advancing wireframe node grid (no WebGL/Three.js).
// - Animates only on >= 768px, when visible, and when the tab is active; it reacts gently to the cursor on desktop.
// - On mobile and with prefers-reduced-motion it renders a single static frame (no animation loop at all).
export default function HeroCanvas() {
    const ref = useRef<HTMLCanvasElement>(null)

    useEffect(() => {
        const canvas = ref.current
        const ctx = canvas?.getContext('2d')
        if (!canvas || !ctx) return

        const COLS = 15
        const ROWS = 11
        const GX = 1.15
        const GZ = 1
        const ZR = ROWS * GZ
        const SPEED = 0.42

        let w = 0
        let h = 0
        let raf = 0
        let visible = true
        let tx = 0 // cursor target (-1..1)
        let ty = 0
        let mx = 0 // smoothed
        let my = 0
        const start = performance.now()
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
        const wide = window.matchMedia('(min-width: 768px)')
        const animated = () => !reduce.matches && wide.matches

        const draw = (t: number) => {
            ctx.clearRect(0, 0, w, h)
            const cx = w / 2
            const horizon = h * 0.34
            const f = h * 0.95
            const camX = mx * 1.5
            const camY = 1.7 + my * 0.45
            const px = new Float32Array(COLS * ROWS)
            const py = new Float32Array(COLS * ROWS)
            const pa = new Float32Array(COLS * ROWS)
            const pz = new Float32Array(COLS * ROWS)
            for (let j = 0; j < ROWS; j++) {
                for (let i = 0; i < COLS; i++) {
                    const k = j * COLS + i
                    const z = (((j * GZ - t * SPEED) % ZR) + ZR) % ZR
                    const zz = z + 0.5
                    const x = (i - (COLS - 1) / 2) * GX
                    const y = 0.55 * Math.sin(x * 0.7 + t * 0.8) + 0.45 * Math.cos(zz * 0.6 + t * 0.6)
                    const s = f / (zz + 1.1)
                    px[k] = cx + (x - camX) * s
                    py[k] = horizon + (camY - y) * s
                    pz[k] = z
                    pa[k] = Math.pow(1 - z / ZR, 1.5) * Math.min(1, z / 1.4) * 1.0
                }
            }
            ctx.lineWidth = 1.3
            for (let j = 0; j < ROWS; j++) {
                for (let i = 0; i < COLS; i++) {
                    const k = j * COLS + i
                    const a = pa[k]
                    if (a < 0.02) continue
                    if (i < COLS - 1) {
                        ctx.strokeStyle = `rgba(96,165,250,${(a * 0.95).toFixed(3)})`
                        ctx.beginPath()
                        ctx.moveTo(px[k], py[k])
                        ctx.lineTo(px[k + 1], py[k + 1])
                        ctx.stroke()
                    }
                    const n = k + COLS
                    if (j < ROWS - 1 && pz[n] > pz[k]) {
                        ctx.strokeStyle = `rgba(129,140,248,${(a * 0.8).toFixed(3)})`
                        ctx.beginPath()
                        ctx.moveTo(px[k], py[k])
                        ctx.lineTo(px[n], py[n])
                        ctx.stroke()
                    }
                    ctx.fillStyle = `rgba(219,234,254,${Math.min(1, a * 1.6).toFixed(3)})`
                    ctx.beginPath()
                    ctx.arc(px[k], py[k], 1.5 + a * 2.8, 0, Math.PI * 2)
                    ctx.fill()
                }
            }
        }

        const resize = () => {
            const r = canvas.getBoundingClientRect()
            const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
            w = r.width
            h = r.height
            canvas.width = Math.round(w * dpr)
            canvas.height = Math.round(h * dpr)
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
            draw(animated() ? (performance.now() - start) / 1000 : 0)
        }

        const loop = () => {
            raf = 0
            if (!visible || document.hidden || !animated()) return
            mx += (tx - mx) * 0.04
            my += (ty - my) * 0.04
            draw((performance.now() - start) / 1000)
            raf = requestAnimationFrame(loop)
        }
        const kick = () => {
            if (!raf && visible && !document.hidden && animated()) raf = requestAnimationFrame(loop)
        }

        const onPointer = (e: PointerEvent) => {
            if (e.pointerType !== 'mouse') return
            tx = (e.clientX / window.innerWidth - 0.5) * 2
            ty = (e.clientY / window.innerHeight - 0.5) * 2
        }
        const io = new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting
            if (visible) kick()
        })
        io.observe(canvas)

        resize()
        kick()
        window.addEventListener('resize', resize)
        window.addEventListener('pointermove', onPointer, { passive: true })
        document.addEventListener('visibilitychange', kick)
        reduce.addEventListener('change', kick)
        wide.addEventListener('change', () => { resize(); kick() })
        return () => {
            if (raf) cancelAnimationFrame(raf)
            io.disconnect()
            window.removeEventListener('resize', resize)
            window.removeEventListener('pointermove', onPointer)
            document.removeEventListener('visibilitychange', kick)
            reduce.removeEventListener('change', kick)
        }
    }, [])

    return <canvas ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full lg:[mask-image:linear-gradient(to_right,rgba(0,0,0,0.3),rgba(0,0,0,0.3)_38%,black_68%)]" />
}
