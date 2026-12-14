import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { CalendarX2, Star, XCircle } from 'lucide-react'
import { useSkillSwap } from '../../store/SkillSwapContext'
import { Avatar, Stars, StatusBadge } from '../../components/ui'
import { EmptyState } from './Overview'
import { cn, fmtDateTime } from '../../lib/utils'
import type { Booking } from '../../types'

type Tab = 'upcoming' | 'past' | 'all' | 'calendar'

export default function Sessions() {
  const { state, bookingsOf, cancelBooking, rateBooking } = useSkillSwap()
  const [tab, setTab] = useState<Tab>('upcoming')
  const [toast, setToast] = useState<string | null>(null)

  const bookings = bookingsOf(state.currentMemberId)
  const now = Date.now()

  const filtered = useMemo(() => {
    return bookings.filter((b) => {
      if (tab === 'all') return true
      const ended = new Date(b.endISO).getTime() <= now
      const active = b.status === 'Booked' && !ended
      if (tab === 'upcoming') return active
      return !active // past: completed, cancelled, or booked-but-ended
    })
  }, [bookings, tab, now])

  const act = (fn: () => { ok: boolean; error?: string }, msg: string) => {
    const res = fn()
    setToast(res.ok ? msg : res.error ?? 'Action failed')
    setTimeout(() => setToast(null), 3500)
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-widest text-gold/70">Sessions</p>
          <h1 className="mt-1 font-display text-3xl font-semibold text-cream">My Sessions</h1>
          <p className="mt-1 text-sm text-mist">Every booking you've made as a learner.</p>
        </div>
        <div className="flex gap-1 rounded-xl border border-white/10 bg-white/[0.03] p-1">
          {(['upcoming', 'past', 'all', 'calendar'] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={cn(
                'rounded-lg px-3.5 py-1.5 text-xs font-medium capitalize transition',
                tab === t ? 'bg-gold/15 text-gold-light' : 'text-mist hover:text-cream',
              )}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {tab === 'calendar' ? (
        <CalendarView />
      ) : filtered.length === 0 ? (
        <div className="card"><EmptyState text="Nothing here yet." /></div>
      ) : (
        <div className="space-y-4">
          {filtered.map((b) => (
            <BookingRow key={b.id} booking={b} onCancel={(id) => act(() => cancelBooking(id, state.currentMemberId), 'Session cancelled — refund issued.')} onRate={(id, r) => act(() => rateBooking(id, r, state.currentMemberId), 'Thanks for rating!')} />
          ))}
        </div>
      )}

      <AnimatePresence>
        {toast && (
          <motion.div
            className="fixed bottom-6 left-1/2 z-[90] -translate-x-1/2 rounded-full border border-gold/30 bg-ink-900/90 px-5 py-2.5 text-sm text-cream shadow-card backdrop-blur"
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function BookingRow({ booking: b, onCancel, onRate }: { booking: Booking; onCancel: (id: string) => void; onRate: (id: string, r: number) => void }) {
  const { offerById, memberById } = useSkillSwap()
  const offer = offerById(b.offerId)
  const mentor = memberById(b.mentorId)
  const learner = memberById(b.learnerId)
  const [confirming, setConfirming] = useState(false)

  const hoursLeft = (new Date(b.startISO).getTime() - Date.now()) / 3600000
  const canCancel = b.status === 'Booked'
  const refundPreview = canCancel ? (hoursLeft >= 2 ? b.credits : Math.floor(b.credits * 0.5)) : 0

  return (
    <div className="card p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <Avatar member={mentor} size="md" />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-display text-lg font-semibold text-cream">{offer?.title ?? 'Session'}</h3>
              <StatusBadge status={b.status} />
            </div>
            <p className="mt-0.5 text-xs text-mist">
              Mentor: <span className="text-cream/80">{mentor?.name}</span> · Learner: <span className="text-cream/80">{learner?.name}</span>
            </p>
            <p className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-mist">
              <span>{fmtDateTime(b.startISO)}</span>
              <span>· {Math.round((new Date(b.endISO).getTime() - new Date(b.startISO).getTime()) / 60000)} min</span>
              <span className="inline-flex items-center gap-1 text-gold-light">· {b.credits} credit{b.credits > 1 ? 's' : ''}</span>
              <span className="font-mono text-[10px] text-mist/60">{b.id}</span>
            </p>
          </div>
        </div>

        <div className="flex flex-col items-end gap-2">
          {canCancel && (
            confirming ? (
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-mist">Refund {refundPreview} cr?</span>
                <button onClick={() => { onCancel(b.id); setConfirming(false) }} className="rounded-lg bg-red-400/15 px-3 py-1.5 text-xs font-medium text-red-300 hover:bg-red-400/25">Confirm</button>
                <button onClick={() => setConfirming(false)} className="rounded-lg border border-white/10 px-3 py-1.5 text-xs text-mist hover:text-cream">Keep</button>
              </div>
            ) : (
              <button onClick={() => setConfirming(true)} className="flex items-center gap-1.5 rounded-lg border border-red-400/30 px-3 py-1.5 text-xs text-red-300 transition hover:bg-red-400/10">
                <XCircle size={13} /> Cancel · +{refundPreview} cr
              </button>
            )
          )}
          {b.status === 'Booked' && hoursLeft < 0 && (
            <span className="chip !text-mist"><CalendarX2 size={11} /> Awaiting mentor completion</span>
          )}
        </div>
      </div>

      {/* Rating */}
      {b.status === 'Completed' && (
        <div className="mt-4 flex items-center gap-3 border-t border-white/[0.05] pt-4">
          <span className="text-xs text-mist">Rate {mentor?.name?.split(' ')[0]}:</span>
          {b.rating !== undefined ? (
            <span className="flex items-center gap-2 text-sm text-gold-light">
              <Stars value={b.rating} size={15} /> Rated {b.rating}/5
            </span>
          ) : (
            <RatingInput onPick={(r) => onRate(b.id, r)} />
          )}
        </div>
      )}
    </div>
  )
}

function RatingInput({ onPick }: { onPick: (r: number) => void }) {
  const [hover, setHover] = useState(0)
  return (
    <div className="flex items-center gap-1" onMouseLeave={() => setHover(0)}>
      {[1, 2, 3, 4, 5].map((i) => (
        <button
          key={i}
          onClick={() => onPick(i)}
          onMouseEnter={() => setHover(i)}
          className="rounded p-0.5 transition hover:scale-110"
          aria-label={`Rate ${i} stars`}
        >
          <Star size={20} className={cn(i <= hover ? 'fill-gold text-gold' : 'text-white/20')} />
        </button>
      ))}
    </div>
  )
}


function CalendarView() {
  const { state, bookingsOf, offerById } = useSkillSwap()
  const bookings = bookingsOf(state.currentMemberId).filter((b) => b.status === 'Booked')
  const days = useMemo(() => {
    const out: Date[] = []
    const d = new Date(); d.setHours(0, 0, 0, 0)
    for (let i = 0; i < 7; i++) { out.push(new Date(d)); d.setDate(d.getDate() + 1) }
    return out
  }, [])
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
      {days.map((day) => {
        const dayKey = day.toDateString()
        const items = bookings.filter((b) => new Date(b.startISO).toDateString() === dayKey)
        return (
          <div key={dayKey} className="card min-h-[120px] p-3">
            <p className={cn('mb-2 text-[11px] font-semibold uppercase tracking-wide', day.toDateString() === new Date().toDateString() ? 'text-gold-light' : 'text-mist')}>{day.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</p>
            <div className="space-y-1.5">
              {items.map((b) => (
                <div key={b.id} className="rounded-lg border border-gold/25 bg-gold/[0.07] px-2 py-1.5">
                  <p className="truncate text-[11px] font-medium text-cream">{new Date(b.startISO).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })} · {offerById(b.offerId)?.title}</p>
                </div>
              ))}
              {items.length === 0 && <p className="text-[10px] text-mist/50">No sessions</p>}
            </div>
          </div>
        )
      })}
    </div>
  )
}
