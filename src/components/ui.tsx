import { cn } from '../lib/utils'
import type { Member } from '../types'

export function Avatar({ member, size = 'md', className }: { member?: Member; size?: 'sm' | 'md' | 'lg' | 'xl'; className?: string }) {
  const initials = (member?.name ?? '?')
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
  const sizes = { sm: 'h-8 w-8 text-xs', md: 'h-10 w-10 text-sm', lg: 'h-14 w-14 text-lg', xl: 'h-20 w-20 text-2xl' }
  return (
    <div
      className={cn('flex shrink-0 items-center justify-center rounded-full font-semibold text-ink-950 ring-1 ring-gold/40', sizes[size], className)}
      style={{ background: `linear-gradient(135deg, ${member?.color ?? '#D6B56D'}, #8f7440)` }}
      aria-hidden
    >
      {initials}
    </div>
  )
}

export function Stars({ value, size = 14 }: { value: number; size?: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" title={`${value.toFixed(1)} / 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <svg key={i} width={size} height={size} viewBox="0 0 24 24" fill={i <= Math.round(value) ? '#D6B56D' : 'none'} stroke={i <= Math.round(value) ? '#D6B56D' : '#3a3a3a'} strokeWidth="1.5">
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
        </svg>
      ))}
    </span>
  )
}

export function LevelBadge({ level }: { level: string }) {
  const styles: Record<string, string> = {
    Beginner: 'border-emerald-400/30 text-emerald-300',
    Intermediate: 'border-sky-400/30 text-sky-300',
    Advanced: 'border-fuchsia-400/30 text-fuchsia-300',
  }
  return <span className={cn('chip', styles[level] ?? '')}>{level}</span>
}

export function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    Booked: 'border-gold/40 text-gold-light bg-gold/10',
    Completed: 'border-emerald-400/30 text-emerald-300 bg-emerald-400/10',
    Cancelled: 'border-red-400/30 text-red-300 bg-red-400/10',
  }
  return <span className={cn('chip', styles[status] ?? '')}>{status}</span>
}
