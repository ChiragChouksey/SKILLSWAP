import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { CalendarDays, CheckCircle2, Clock, Coins, Sparkles, X, XCircle } from 'lucide-react'
import type { Offer, SlotInstance } from '../types'
import { useSkillSwap } from '../store/SkillSwapContext'
import { offerSlots } from '../lib/utils'
import { Avatar, LevelBadge, Stars } from './ui'

export function BookingModal({ offer, onClose }: { offer: Offer | null; onClose: () => void }) {
  const navigate = useNavigate()
  const { state, memberById, balanceOf, mentorRating, bookSlot } = useSkillSwap()
  const [selectedKey, setSelectedKey] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<{ id: string; slot: SlotInstance } | null>(null)

  const slots = useMemo<SlotInstance[]>(
    () => (offer ? offerSlots(offer, state.bookings) : []),
    [offer, state.bookings],
  )
  const mentor = offer ? memberById(offer.mentorId) : undefined
  const rating = offer ? mentorRating(offer.mentorId) : { avg: 0, count: 0 }
  const balance = balanceOf(state.currentMemberId)
  const affordable = offer ? balance >= offer.credits : true

  const grouped = useMemo(() => {
    const map = new Map<string, SlotInstance[]>()
    slots.forEach((s) => {
      const day = s.start.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
      map.set(day, [...(map.get(day) ?? []), s])
    })
    return [...map.entries()]
  }, [slots])

  const selected = slots.find((s) => s.key === selectedKey)

  const confirm = () => {
    if (!offer || !selectedKey) return
    const res = bookSlot(offer.id, selectedKey, state.currentMemberId)
    if (!res.ok) {
      setError(res.error)
      return
    }
    if (selected) setSuccess({ id: res.bookingId ?? 'confirmed', slot: selected })
  }

  return (
    <AnimatePresence>
      {offer && (
        <motion.div
          className="fixed inset-0 z-[80] flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm sm:items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="glass-strong max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl p-6 sm:rounded-3xl"
            initial={{ y: 60, opacity: 0, scale: 0.97 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 40, opacity: 0, scale: 0.97 }}
            transition={{ type: 'spring', damping: 26, stiffness: 300 }}
            onClick={(e) => e.stopPropagation()}
          >
            {success ? (
              <div className="flex flex-col items-center py-10 text-center">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', damping: 12 }}
                  className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-gold/15 text-gold shadow-gold"
                >
                  <CheckCircle2 size={40} />
                </motion.div>
                <h3 className="font-display text-2xl font-semibold text-cream">Booking Confirmed</h3>
                <p className="mt-2 text-sm text-mist">Your session with {mentor?.name} is locked in. {offer.credits} credits deducted.</p>
                <div className="mt-5 w-full rounded-2xl border border-gold/25 bg-gold/[0.06] p-4 text-left">
                  <p className="text-[10px] uppercase tracking-widest text-mist">Booking ID</p>
                  <p className="mt-0.5 font-mono text-lg font-bold text-gold-light">{success.id}</p>
                  <div className="mt-3 space-y-1 text-xs text-cream/85">
                    <p className="font-medium">{offer.title}</p>
                    <p>{success.slot.start.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })} · {success.slot.start.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })} – {success.slot.end.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</p>
                    <p className="text-gold-light">−{offer.credits} credits</p>
                  </div>
                </div>
                <div className="mt-5 flex w-full gap-2">
                  <button onClick={() => { setSuccess(null); setSelectedKey(null); onClose() }} className="btn-ghost flex-1 !py-2.5 text-xs">Done</button>
                  <button onClick={() => { onClose(); navigate('/app/sessions') }} className="btn-gold flex-1 !py-2.5 text-xs">View in My Sessions</button>
                </div>
              </div>
            ) : (
              <>
                <div className="mb-5 flex items-start justify-between gap-4">
                  <div>
                    <div className="mb-1 flex items-center gap-2">
                      <LevelBadge level={offer.level} />
                      <span className="chip">{offer.category}</span>
                    </div>
                    <h3 className="font-display text-2xl font-semibold text-cream">{offer.title}</h3>
                  </div>
                  <button onClick={onClose} className="rounded-full p-2 text-mist transition hover:bg-white/5 hover:text-cream" aria-label="Close">
                    <X size={20} />
                  </button>
                </div>

                <div className="mb-5 flex items-center gap-3 rounded-xl border border-white/5 bg-white/[0.03] p-3">
                  <Avatar member={mentor} size="md" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-cream">{mentor?.name}</p>
                    <p className="truncate text-xs text-mist">{mentor?.title}</p>
                  </div>
                  {rating.count > 0 && (
                    <div className="text-right">
                      <Stars value={rating.avg} size={12} />
                      <p className="text-[11px] text-mist">{rating.avg.toFixed(1)} · {rating.count} ratings</p>
                    </div>
                  )}
                </div>

                <p className="mb-4 text-xs leading-relaxed text-mist">{offer.description}</p>

                <div className="mb-5 grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-xl border border-white/5 bg-white/[0.03] p-3">
                    <Coins size={15} className="mx-auto mb-1 text-gold" />
                    <p className="text-sm font-semibold text-cream">{offer.credits} cr</p>
                    <p className="text-[10px] uppercase tracking-wide text-mist">Cost</p>
                  </div>
                  <div className="rounded-xl border border-white/5 bg-white/[0.03] p-3">
                    <Clock size={15} className="mx-auto mb-1 text-gold" />
                    <p className="text-sm font-semibold text-cream">{offer.durationMin}m</p>
                    <p className="text-[10px] uppercase tracking-wide text-mist">Duration</p>
                  </div>
                  <div className="rounded-xl border border-white/5 bg-white/[0.03] p-3">
                    <Sparkles size={15} className="mx-auto mb-1 text-gold" />
                    <p className="text-sm font-semibold text-cream">{balance} cr</p>
                    <p className="text-[10px] uppercase tracking-wide text-mist">Your balance</p>
                  </div>
                </div>

                {!affordable && (
                  <div className="mb-4 flex items-center gap-2 rounded-xl border border-red-400/30 bg-red-400/10 p-3 text-xs text-red-200">
                    <XCircle size={15} /> Insufficient credits — you need {offer.credits} but have {balance}.
                  </div>
                )}

                <h4 className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-mist">
                  <CalendarDays size={13} className="text-gold" /> Pick a date & time
                </h4>
                <div className="mb-5 max-h-56 space-y-3 overflow-y-auto pr-1">
                  {grouped.map(([day, daySlots]) => (
                    <div key={day}>
                      <p className="mb-1.5 text-[11px] font-medium uppercase tracking-wide text-mist/70">{day}</p>
                      <div className="flex flex-wrap gap-1.5">
                        {daySlots.map((s) => {
                          const disabled = s.booked || s.start.getTime() <= Date.now()
                          const active = selectedKey === s.key
                          return (
                            <button
                              key={s.key}
                              disabled={disabled}
                              onClick={() => { setSelectedKey(s.key); setError(null) }}
                              className={`rounded-lg border px-2.5 py-1.5 text-xs transition ${
                                active
                                  ? 'border-gold bg-gold/20 text-gold-light'
                                  : disabled
                                    ? 'cursor-not-allowed border-white/5 bg-white/[0.02] text-mist/40 line-through'
                                    : 'border-white/10 bg-white/[0.04] text-cream/80 hover:border-gold/50 hover:text-gold-light'
                              }`}
                            >
                              {s.start.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  ))}
                </div>

                {selected && (
                  <div className="mb-4 rounded-xl border border-gold/25 bg-gold/5 p-3 text-xs text-cream/90">
                    <span className="text-gold-light font-medium">{selected.start.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</span>
                    {' · '}
                    {selected.start.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}
                    {' — '}
                    {selected.end.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}
                    <span className="float-right text-gold-light">−{offer.credits} credits</span>
                  </div>
                )}

                {error && (
                  <div className="mb-4 flex items-center gap-2 rounded-xl border border-red-400/30 bg-red-400/10 p-3 text-xs text-red-200">
                    <XCircle size={15} /> {error}
                  </div>
                )}

                <button
                  onClick={confirm}
                  disabled={!selected || !affordable}
                  className="btn-gold w-full disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Coins size={15} /> Confirm Booking{selected ? ` · ${offer.credits} credits` : ''}
                </button>
                <p className="mt-3 text-center text-[11px] text-mist/60">
                  Credits are deducted now; your mentor is paid when the session is completed.
                </p>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
