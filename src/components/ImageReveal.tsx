import { useEffect, useState } from 'react'
import { cn } from '../lib/utils'

/**
 * Full-image hover swap: the alternate image fades in over the ENTIRE frame
 * on hover (no cursor tracking, no masks). Touch devices tap to toggle.
 * To remove the fade, change `duration-500`/`duration-700` to `duration-0`.
 */
export function ImageReveal({ a, b, alt, className }: { a: string; b: string; alt: string; className?: string }) {
  const [on, setOn] = useState(false)
  const [fine, setFine] = useState(false)
  useEffect(() => { setFine(window.matchMedia('(hover: hover)').matches) }, [])
  const showB = fine ? on : on

  return (
    <div
      onMouseEnter={() => setOn(true)}
      onMouseLeave={() => setOn(false)}
      onClick={() => { if (!fine) setOn((v) => !v) }}
      className={cn('group relative cursor-pointer overflow-hidden rounded-2xl bg-ink-800', className)}
    >
      <img
        src={a}
        alt={alt}
        loading="lazy"
        className={cn('absolute inset-0 h-full w-full object-cover transition-all duration-700 ease-out', showB && 'scale-105 opacity-0')}
      />
      <img
        src={b}
        alt=""
        aria-hidden
        loading="lazy"
        className={cn('absolute inset-0 h-full w-full object-cover transition-all duration-700 ease-out', showB ? 'scale-100 opacity-100' : 'scale-105 opacity-0')}
      />
      {!fine && (
        <span className="pointer-events-none absolute bottom-3 right-3 rounded-full border border-white/15 bg-black/50 px-3 py-1 text-[10px] uppercase tracking-widest text-mist backdrop-blur">
          {on ? 'Tap to revert' : 'Tap to reveal'}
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
