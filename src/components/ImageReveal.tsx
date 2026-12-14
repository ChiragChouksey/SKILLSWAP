import { useEffect, useRef, useState } from 'react'
import { cn } from '../lib/utils'

/**
 * Mouse-following image reveal: image B is masked by a soft radial gradient
 * that tracks the cursor. On touch devices, tapping toggles a full crossfade.
 */
export function ImageReveal({ a, b, alt, className }: { a: string; b: string; alt: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null)
  const [tapped, setTapped] = useState(false)
  const [fine, setFine] = useState(false)
  const raf = useRef(0)
  const pending = useRef<{ x: number; y: number } | null>(null)

  useEffect(() => {
    setFine(window.matchMedia('(hover: hover) and (pointer: fine)').matches)
  }, [])

  useEffect(() => () => cancelAnimationFrame(raf.current), [])

  const onMove = (e: React.MouseEvent) => {
    const rect = ref.current?.getBoundingClientRect()
    if (!rect) return
    pending.current = {
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    }
    if (!raf.current) {
      raf.current = requestAnimationFrame(() => {
        raf.current = 0
        if (pending.current) setPos(pending.current)
      })
    }
  }

  const mask = pos
    ? `radial-gradient(circle 150px at ${pos.x}% ${pos.y}%, black 0%, rgba(0,0,0,0.9) 45%, transparent 75%)`
    : 'radial-gradient(circle 0px at 50% 50%, black, transparent)'

  return (
    <div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={() => setPos(null)}
      onClick={() => { if (!fine) setTapped((t) => !t) }}
      className={cn('group relative cursor-crosshair overflow-hidden rounded-2xl bg-ink-800', className)}
    >
      <img src={a} alt={alt} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1.4s] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.08]" />
      <img
        src={b}
        alt=""
        aria-hidden
        loading="lazy"
        className="absolute inset-0 h-full w-full object-cover transition-[opacity,transform] duration-[1.4s] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.12]"
        style={fine ? { WebkitMaskImage: mask, maskImage: mask } : { opacity: tapped ? 1 : 0 }}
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
  const showB = fine ? on : on // tap toggles on touch; hover sets on desktop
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
