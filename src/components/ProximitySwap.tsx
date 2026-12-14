import { useEffect, useRef, useState } from 'react'
import { cn } from '../lib/utils'

/**
 * Proximity image swap: the alternate image cross-fades in when the cursor
 * comes within ~80px of the section (not only on hover), and fades back out
 * when it moves ~140px away. Hysteresis prevents flicker at the boundary.
 *
 * Tunables:
 *  - ENTER_PX / LEAVE_PX : proximity thresholds in px
 *  - duration-500        : crossfade length (300–500ms recommended)
 *  - ease-in-out         : timing function
 *  - scale-105           : subtle zoom on the incoming image (remove if unwanted)
 */
const ENTER_PX = 80
const LEAVE_PX = 140

export function ProximitySwap({ a, b, alt, className }: { a: string; b: string; alt: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [on, setOn] = useState(false)
  const [reduced, setReduced] = useState(false)

  // Preload both images so the swap never flashes
  useEffect(() => {
    ;[a, b].forEach((src) => { const img = new Image(); img.src = src })
    setReduced(window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  }, [a, b])

  useEffect(() => {
    let raf = 0
    const onMove = (e: MouseEvent) => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const el = ref.current
        if (!el) return
        const r = el.getBoundingClientRect()
        // distance from cursor to the (unexpanded) rect — negative inside
        const dx = Math.max(r.left - e.clientX, 0, e.clientX - r.right)
        const dy = Math.max(r.top - e.clientY, 0, e.clientY - r.bottom)
        const dist = Math.hypot(dx, dy)
        setOn((prev) => (prev ? dist < LEAVE_PX : dist < ENTER_PX))
      })
    }
    window.addEventListener('mousemove', onMove, { passive: true })
    return () => { window.removeEventListener('mousemove', onMove); cancelAnimationFrame(raf) }
  }, [])

  const fade = reduced ? 'transition-none' : 'transition-all duration-500 ease-in-out'

  return (
    <div ref={ref} className={cn('relative overflow-hidden rounded-2xl bg-ink-800', className)}>
      <img
        src={a}
        alt={alt}
        loading="lazy"
        className={cn('absolute inset-0 h-full w-full object-cover', fade, on && 'scale-105 opacity-0')}
      />
      <img
        src={b}
        alt=""
        aria-hidden
        loading="lazy"
        className={cn('absolute inset-0 h-full w-full object-cover', fade, on ? 'scale-100 opacity-100' : 'scale-105 opacity-0')}
      />
    </div>
  )
}
