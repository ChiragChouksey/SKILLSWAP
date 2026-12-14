import { useEffect, useRef, useState } from 'react'
import { cn } from '../lib/utils'

/**
 * Mouse-following image reveal with buttery cursor tracking.
 * The revealed layer is masked by a soft radial gradient whose position and
 * radius are lerped every animation frame, so it glides after the cursor
 * instead of snapping. Touch devices get a tap-to-reveal crossfade.
 */
export function ImageReveal({ a, b, alt, className }: { a: string; b: string; alt: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [frame, setFrame] = useState({ x: 50, y: 50, s: 0 })
  const target = useRef<{ x: number; y: number; s: number } | null>(null)
  const cur = useRef({ x: 50, y: 50, s: 0 })
  const raf = useRef(0)
  const [tapped, setTapped] = useState(false)
  const [fine, setFine] = useState(false)

  useEffect(() => {
    setFine(window.matchMedia('(hover: hover) and (pointer: fine)').matches)
    return () => cancelAnimationFrame(raf.current)
  }, [])

  const tick = () => {
    const t = target.current
    const c = cur.current
    if (!t) { raf.current = 0; return }
    const k = 0.16 // lerp factor — lower = smoother/slower follow
    c.x += (t.x - c.x) * k
    c.y += (t.y - c.y) * k
    c.s += (t.s - c.s) * k
    if (Math.abs(c.s - t.s) < 0.005 && Math.hypot(c.x - t.x, c.y - t.y) < 0.05) {
      c.x = t.x; c.y = t.y; c.s = t.s
    }
    if (t.s === 0 && c.s < 0.01) {
      c.s = 0
      setFrame({ ...c })
      target.current = null
      raf.current = 0
      return
    }
    setFrame({ ...c })
    raf.current = requestAnimationFrame(tick)
  }

  const ensureLoop = () => {
    if (!raf.current) raf.current = requestAnimationFrame(tick)
  }

  const onMove = (e: React.MouseEvent) => {
    const rect = ref.current?.getBoundingClientRect()
    if (!rect) return
    target.current = {
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
      s: 1,
    }
    ensureLoop()
  }

  const onLeave = () => {
    if (target.current) target.current = { ...target.current, s: 0 }
    ensureLoop()
  }

  const radius = 230 * frame.s
  const mask = `radial-gradient(circle ${radius}px at ${frame.x}% ${frame.y}%, black 0%, rgba(0,0,0,0.85) 55%, transparent 100%)`

  return (
    <div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      onClick={() => { if (!fine) setTapped((t) => !t) }}
      className={cn('group relative cursor-crosshair overflow-hidden rounded-2xl bg-ink-800', className)}
    >
      <img src={a} alt={alt} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1.4s] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]" />
      <img
        src={b}
        alt=""
        aria-hidden
        loading="lazy"
        className="absolute inset-0 h-full w-full object-cover"
        style={fine ? { WebkitMaskImage: mask, maskImage: mask } : { opacity: tapped ? 1 : 0, transition: 'opacity .5s ease' }}
      />
      {!fine && (
        <span className="pointer-events-none absolute bottom-3 right-3 rounded-full border border-white/15 bg-black/50 px-3 py-1 text-[10px] uppercase tracking-widest text-mist backdrop-blur">
          {tapped ? 'Tap to revert' : 'Tap to reveal'}
        </span>
      )}
    </div>
  )
}

/** Simple hover/tap crossfade image tile (for category cards). */
export function ImageSwap({ a, b, alt, className, imgClassName }: { a: string; b: string; alt: string; className?: string; imgClassName?: string }) {
  const [on, setOn] = useState(false)
  const [fine, setFine] = useState(false)
  useEffect(() => { setFine(window.matchMedia('(hover: hover)').matches) }, [])
  const showB = fine ? on : on
  return (
    <div
      className={cn('relative overflow-hidden', className)}
      onMouseEnter={() => setOn(true)}
      onMouseLeave={() => setOn(false)}
      onClick={() => { if (!fine) setOn((v) => !v) }}
    >
      <img src={a} alt={alt} loading="lazy" className={cn('h-full w-full object-cover transition-all duration-700', imgClassName, showB && 'scale-110 opacity-0')} />
      <img src={b} alt="" aria-hidden loading="lazy" className={cn('absolute inset-0 h-full w-full object-cover transition-all duration-700', imgClassName, showB ? 'scale-100 opacity-100' : 'scale-105 opacity-0')} />
    </div>
  )
}
