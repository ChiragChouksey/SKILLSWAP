import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { CheckCircle2, CircleAlert, Plus } from 'lucide-react'
import { useSkillSwap } from '../../store/SkillSwapContext'
import { Avatar, StatusBadge } from '../../components/ui'
import { EmptyState } from './Overview'
import { CATEGORIES, LEVELS, cn, fmtDateTime, timeKey } from '../../lib/utils'
import type { Booking, Category, Level, SlotTemplate } from '../../types'

const TIMES = [10, 12, 15, 17, 19].flatMap((h) => [h, h + 0.5].map((hh) => hh)) // hour or hour.5

export default function MentorDesk() {
  const { state, memberById, mentorBookingsOf, createOffer, completeBooking } = useSkillSwap()
  const member = memberById(state.currentMemberId)!
  const [toast, setToast] = useState<string | null>(null)
  const [showForm, setShowForm] = useState(false)

  const bookings = mentorBookingsOf(member.id)

  const act = (fn: () => { ok: boolean; error?: string }, msg: string) => {
    const res = fn()
    setToast(res.ok ? msg : res.error ?? 'Action failed')
    setTimeout(() => setToast(null), 4000)
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-widest text-gold/70">Mentor Desk</p>
          <h1 className="mt-1 font-display text-3xl font-semibold text-cream">Mentor Dashboard</h1>
          <p className="mt-1 text-sm text-mist">Create skill offers and manage incoming bookings.</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="btn-gold !px-4 !py-2 text-xs">
          {showForm ? 'Close form' : <><Plus size={14} /> New Offer</>}
        </button>
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-8 overflow-hidden"
          >
            <OfferForm
              onSubmit={(data) => {
                const res = createOffer(data, member.id)
                setToast(res.ok ? 'Offer published to the marketplace!' : res.error ?? 'Failed')
                setTimeout(() => setToast(null), 4000)
                if (res.ok) setShowForm(false)
              }}
              onCancel={() => setShowForm(false)}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bookings table */}
      <section className="card overflow-hidden">
        <div className="border-b border-white/[0.06] px-5 py-4">
          <h2 className="font-display text-lg font-semibold text-cream">Bookings for Your Offers</h2>
          <p className="text-xs text-mist">Sorted by session start time.</p>
        </div>
        {bookings.length === 0 ? (
          <EmptyState text="No bookings on your offers yet. Create an offer to start earning." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-sm">
              <thead>
                <tr className="border-b border-white/[0.06] text-left text-[11px] uppercase tracking-wider text-mist">
                  <th className="px-5 py-3 font-medium">Booking</th>
                  <th className="px-5 py-3 font-medium">Learner</th>
                  <th className="px-5 py-3 font-medium">Session</th>
                  <th className="px-5 py-3 font-medium">Credits</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 text-right font-medium">Action</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((b) => (
                  <MentorBookingRow key={b.id} booking={b} onComplete={(id) => act(() => completeBooking(id, member.id), 'Session completed — credits earned!')} />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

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

function MentorBookingRow({ booking: b, onComplete }: { booking: Booking; onComplete: (id: string) => void }) {
  const { offerById, memberById } = useSkillSwap()
  const offer = offerById(b.offerId)
  const learner = memberById(b.learnerId)
  const started = new Date(b.startISO).getTime() <= Date.now()
  const canComplete = b.status === 'Booked' && started

  return (
    <tr className="border-b border-white/[0.04] transition hover:bg-white/[0.02]">
      <td className="px-5 py-3 font-mono text-[11px] text-mist">{b.id}</td>
      <td className="px-5 py-3">
        <div className="flex items-center gap-2.5">
          <Avatar member={learner} size="sm" />
          <div>
            <p className="text-xs font-medium text-cream">{learner?.name}</p>
            <p className="text-[10px] text-mist">{learner?.title}</p>
          </div>
        </div>
      </td>
      <td className="px-5 py-3">
        <p className="text-xs font-medium text-cream">{offer?.title}</p>
        <p className="text-[11px] text-mist">{fmtDateTime(b.startISO)}</p>
      </td>
      <td className="px-5 py-3 text-xs text-gold-light">{b.credits} cr</td>
      <td className="px-5 py-3"><StatusBadge status={b.status} /></td>
      <td className="px-5 py-3 text-right">
        {b.status === 'Booked' ? (
          <button
            onClick={() => onComplete(b.id)}
            disabled={!canComplete}
            title={canComplete ? 'Mark completed' : 'Available once the session starts'}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition',
              canComplete
                ? 'bg-emerald-400/15 text-emerald-300 hover:bg-emerald-400/25'
                : 'cursor-not-allowed bg-white/[0.04] text-mist/50',
            )}
          >
            <CheckCircle2 size={13} /> {canComplete ? 'Complete' : 'Starts ' + fmtDateTime(b.startISO).split('·')[0]}
          </button>
        ) : (
          <span className="text-[11px] text-mist/50">—</span>
        )}
      </td>
    </tr>
  )
}

/* ------------------------------ offer form ------------------------------- */

interface OfferFormData {
  title: string
  category: Category
  level: Level
  description: string
  durationMin: number
  credits: number
  slots: SlotTemplate[]
}

function OfferForm({ onSubmit, onCancel }: { onSubmit: (d: Omit<OfferFormData, never>) => void; onCancel: () => void }) {
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState<Category>('Programming')
  const [level, setLevel] = useState<Level>('Beginner')
  const [description, setDescription] = useState('')
  const [durationMin, setDurationMin] = useState(60)
  const [credits, setCredits] = useState(2)
  const [slots, setSlots] = useState<SlotTemplate[]>([])
  const [errors, setErrors] = useState<string[]>([])

  const days = useMemo(() => Array.from({ length: 7 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() + i)
    return d
  }), [])

  const toggleSlot = (dayOffset: number, hour: number, minute: number) => {
    const exists = slots.some((s) => s.dayOffset === dayOffset && s.hour === hour && s.minute === minute)
    setSlots(exists
      ? slots.filter((s) => !(s.dayOffset === dayOffset && s.hour === hour && s.minute === minute))
      : [...slots, { dayOffset, hour, minute }])
  }

  const isSelected = (dayOffset: number, hour: number, minute: number) =>
    slots.some((s) => s.dayOffset === dayOffset && s.hour === hour && s.minute === minute)

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const errs: string[] = []
    if (!title.trim()) errs.push('Skill title is required.')
    if (!description.trim()) errs.push('Description is required.')
    if (!Number.isInteger(credits) || credits < 1 || credits > 5) errs.push('Credit cost must be a whole number between 1 and 5.')
    if (durationMin !== 30 && durationMin !== 60) errs.push('Duration must be 30 or 60 minutes.')
    const future = slots.filter((s) => {
      const d = new Date()
      d.setDate(d.getDate() + s.dayOffset)
      d.setHours(s.hour, s.minute, 0, 0)
      return d.getTime() > Date.now()
    })
    if (!future.length) errs.push('Select at least one future time slot.')
    if (errs.length) { setErrors(errs); return }
    setErrors([])
    onSubmit({ title: title.trim(), category, level, description: description.trim(), durationMin, credits, slots: future })
  }

  return (
    <form onSubmit={submit} className="card space-y-5 p-6">
      <h3 className="font-display text-xl font-semibold text-cream">Create a Skill Offer</h3>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="label">Skill title *</label>
          <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Guitar for Beginners" />
        </div>
        <div>
          <label className="label">Category</label>
          <select className="input" value={category} onChange={(e) => setCategory(e.target.value as Category)}>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Difficulty level</label>
          <select className="input" value={level} onChange={(e) => setLevel(e.target.value as Level)}>
            {LEVELS.map((l) => <option key={l}>{l}</option>)}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className="label">Description *</label>
          <textarea className="input min-h-[80px]" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What will learners gain? What should they bring?" />
        </div>
        <div>
          <label className="label">Duration</label>
          <select className="input" value={durationMin} onChange={(e) => setDurationMin(+e.target.value)}>
            <option value={30}>30 minutes</option>
            <option value={60}>60 minutes</option>
          </select>
        </div>
        <div>
          <label className="label">Credit cost (1–5) *</label>
          <input type="number" min={1} max={5} className="input" value={credits} onChange={(e) => setCredits(+e.target.value)} />
        </div>
      </div>

      <div>
        <label className="label">Available time slots * <span className="normal-case text-mist/60">(tap day × time — {slots.length} selected)</span></label>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {days.map((d, i) => (
            <div key={i} className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-2.5">
              <p className="mb-2 text-[11px] font-medium text-mist">
                {d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
              </p>
              <div className="flex flex-wrap gap-1">
                {TIMES.map((t) => {
                  const h = Math.floor(t)
                  const m = t % 1 ? 30 : 0
                  const sel = isSelected(i, h, m)
                  return (
                    <button
                      type="button"
                      key={`${h}:${m}`}
                      onClick={() => toggleSlot(i, h, m)}
                      className={cn(
                        'rounded-md border px-1.5 py-1 text-[10px] transition',
                        sel ? 'border-gold bg-gold/20 text-gold-light' : 'border-white/10 text-mist hover:border-gold/40 hover:text-cream',
                      )}
                    >
                      {timeKey(h, m)}
                    </button>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {errors.length > 0 && (
        <div className="space-y-1.5 rounded-xl border border-red-400/30 bg-red-400/10 p-3">
          {errors.map((e) => (
            <p key={e} className="flex items-center gap-2 text-xs text-red-200"><CircleAlert size={13} /> {e}</p>
          ))}
        </div>
      )}

      <div className="flex gap-3">
        <button type="submit" className="btn-gold flex-1 !py-2.5 text-sm"><Plus size={15} /> Publish Offer</button>
        <button type="button" onClick={onCancel} className="btn-ghost !py-2.5 text-sm">Cancel</button>
      </div>
    </form>
  )
}
