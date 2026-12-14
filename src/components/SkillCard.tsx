import { useMemo, useState } from 'react'
import { CalendarClock, Coins, User } from 'lucide-react'
import type { Booking, Member, Offer } from '../types'
import { useSkillSwap } from '../store/SkillSwapContext'
import { isFullyBooked, openSlotCount } from '../lib/utils'
import { Avatar, LevelBadge, Stars } from './ui'

const CATEGORY_ICONS: Record<string, string> = {
  Programming: '💻',
  Design: '🎨',
  'Data & AI': '🤖',
  Business: '📈',
  Languages: '🗣️',
  'Creative Arts': '🎭',
}

export function SkillCard({ offer, onBook, compact = false }: { offer: Offer; onBook?: (offer: Offer) => void; compact?: boolean }) {
  const { state, memberById, mentorRating } = useSkillSwap()
  const mentor = memberById(offer.mentorId)
  const rating = mentorRating(offer.mentorId)
  const [now] = useState(() => new Date())

  const open = useMemo(() => openSlotCount(offer, state.bookings as Booking[], now), [offer, state.bookings, now])
  const full = isFullyBooked(offer, state.bookings as Booking[], now)
  const own = state.currentMemberId === offer.mentorId

  return (
    <article className="card group relative flex h-full flex-col overflow-hidden p-5 hover:border-gold/30 hover:shadow-card">
      <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-gold/5 blur-2xl transition-opacity group-hover:opacity-100" />
      <div className="mb-3 flex items-start justify-between gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-gold/25 bg-gold/10 text-xl">
          {CATEGORY_ICONS[offer.category] ?? '✨'}
        </div>
        <div className="flex flex-col items-end gap-1">
          <span className="chip !border-gold/30 !text-gold-light">{offer.credits} credit{offer.credits > 1 ? 's' : ''}</span>
          <LevelBadge level={offer.level} />
        </div>
      </div>

      <h3 className="font-display text-lg font-semibold leading-snug text-cream">{offer.title}</h3>
      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-mist">{offer.description}</p>

      <div className="mt-3 flex items-center gap-2 text-xs text-mist">
        <Avatar member={mentor as Member} size="sm" />
        <span className="truncate font-medium text-cream/90">{mentor?.name}</span>
        {rating.count > 0 && (
          <span className="ml-auto flex items-center gap-1">
            <Stars value={rating.avg} size={11} />
            <span className="text-gold-light">{rating.avg.toFixed(1)}</span>
            <span className="text-mist/60">({rating.count})</span>
          </span>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-mist">
        <span className="chip !py-0.5">{offer.category}</span>
        <span className="inline-flex items-center gap-1"><CalendarClock size={11} className="text-gold/70" />{offer.durationMin} min</span>
        <span className={`inline-flex items-center gap-1 font-medium ${full ? 'text-red-300' : 'text-emerald-300'}`}>
          {full ? 'Fully booked' : `${open} slot${open === 1 ? '' : 's'} open`}
        </span>
      </div>

      {!compact && (
        <div className="mt-4 flex items-center gap-2 pt-1">
          {own ? (
            <span className="chip w-full justify-center !border-gold/30 !text-gold-light">
              <User size={12} /> Your offer
            </span>
          ) : (
            <button
              onClick={() => onBook?.(offer)}
              disabled={full}
              className="btn-gold w-full !py-2 text-xs disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
            >
              <Coins size={13} /> {full ? 'Fully Booked' : 'Book Session'}
            </button>
          )}
        </div>
      )}
    </article>
  )
}
