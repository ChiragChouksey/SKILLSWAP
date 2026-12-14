import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, CheckSquare, FileText, MessageSquare, Star, Video } from 'lucide-react'
import { useSkillSwap } from '../../store/SkillSwapContext'
import { Avatar } from '../../components/ui'
import { act, useToast } from './common'
import { cn, fmtDateTime } from '../../lib/utils'

const PREP = ['Review any shared notes or resources', 'Prepare questions for the mentor', 'Test your camera & mic (if online)', 'Have a notebook ready']

export default function SessionWorkspace() {
  const { bookingId } = useParams()
  const navigate = useNavigate()
  const { state, memberById, offerById, mentorRating, updateBookingNotes, rateBooking } = useSkillSwap()
  const { setToast, ToastEl } = useToast()
  const booking = state.bookings.find((b) => b.id === bookingId)
  const offer = booking ? offerById(booking.offerId) : undefined
  const me = memberById(state.currentMemberId)!
  const mentor = booking ? memberById(offer?.mentorId ?? '') : undefined
  const learner = booking ? memberById(booking.learnerId) : undefined
  const isMentor = mentor?.id === me.id
  const other = isMentor ? learner : mentor

  const [checked, setChecked] = useState<string[]>([])
  const [notes, setNotes] = useState(booking?.notes ?? '')
  useEffect(() => { setNotes(booking?.notes ?? ''); setChecked((booking?.notes ?? '').split('\n').filter((l) => l.startsWith('[x]')).map((l) => l.slice(3).trim())) }, [booking?.id])

  if (!booking || !offer) {
    return (
      <div className="card mx-auto max-w-md py-14 text-center">
        <p className="text-sm text-mist">Session workspace not found.</p>
        <Link to="/app/sessions" className="btn-ghost mt-4 inline-flex">Back to Sessions</Link>
      </div>
    )
  }
  const rating = other ? mentorRating(other.id) : { avg: 0, count: 0 }
  const sessionCount = state.bookings.filter((b) => b.status === 'Completed' && (b.mentorId === other?.id || b.learnerId === other?.id)).length

  const saveNotes = (text: string) => {
    setNotes(text)
    const lines = text.split('\n')
    const done = lines.filter((l) => l.startsWith('[x] ')).map((l) => l.slice(4).trim())
    setChecked(done)
  }

  return (
    <div>
      <button onClick={() => navigate(-1)} className="mb-4 flex items-center gap-1.5 text-xs text-mist transition hover:text-cream"><ArrowLeft size={14} /> Back</button>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="eyebrow">Session Workspace</p>
          <h1 className="font-display text-2xl font-bold text-cream">{offer?.title}</h1>
          <p className="mt-1 text-xs text-mist">{booking?.id} · {fmtDateTime(booking?.startISO)} · {booking?.status}</p>
        </div>
        <Link to="/app/messages" className="btn-gold !px-4 !py-2 text-xs"><MessageSquare size={13} /> Message {other?.name.split(' ')[0]}</Link>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        {/* Main column */}
        <div className="space-y-5 lg:col-span-2">
          {/* Mentor card */}
          <div className="card flex items-center gap-4 p-5">
            <Avatar member={other} size="lg" />
            <div className="flex-1">
              <p className="font-display text-lg font-semibold text-cream">{other?.name}</p>
              <p className="text-xs text-mist">{other?.title} · {rating.count > 0 ? `${rating.avg.toFixed(1)} ★ (${sessionCount} sessions)` : 'New member'}</p>
            </div>
            <span className={cn('chip capitalize', booking?.status === 'Completed' ? '!text-emerald-300' : booking?.status === 'Cancelled' ? '!text-red-300' : '!text-gold-light')}>{booking?.status}</span>
          </div>

          {/* Prep checklist */}
          {booking?.status !== 'Completed' && booking?.status !== 'Cancelled' && (
            <div className="card p-5">
              <h3 className="mb-3 text-sm font-semibold text-cream">Preparation Checklist</h3>
              <div className="space-y-2">
                {PREP.map((item) => {
                  const done = checked.includes(item)
                  return (
                    <button
                      key={item}
                      onClick={() => {
                        const next = done ? checked.filter((c) => c !== item) : [...checked, item]
                        setChecked(next)
                        saveNotes(next.map((c) => `[x] ${c}`).join('\n'))
                      }}
                      className={cn('flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left text-xs transition hover:bg-white/[0.03]', done ? 'text-mist line-through' : 'text-cream/90')}
                    >
                      <CheckSquare size={15} className={cn(done ? 'text-emerald-400' : 'text-mist/40')} />
                      {item}
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {/* Notes */}
          <div className="card p-5">
            <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-cream"><FileText size={15} className="text-gold" /> Session Notes</h3>
            <textarea
              value={notes}
              onChange={(e) => saveNotes(e.target.value)}
              onBlur={() => act(updateBookingNotes(booking.id, me.id, notes), '', setToast)}
              rows={6}
              placeholder="Take notes during the session… (checklist items are saved as [x] lines)"
              className="input font-mono text-xs"
            />
          </div>
        </div>

        {/* Side column */}
        <div className="space-y-5">
          <div className="card p-5">
            <h3 className="mb-3 text-sm font-semibold text-cream">Session Info</h3>
            <dl className="space-y-2.5 text-xs">
              <div className="flex justify-between"><dt className="text-mist">Date</dt><dd className="text-cream">{booking && new Date(booking.startISO).toLocaleDateString()}</dd></div>
              <div className="flex justify-between"><dt className="text-mist">Time</dt><dd className="text-cream">{booking && new Date(booking.startISO).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })} · {offer?.durationMin}m</dd></div>
              <div className="flex justify-between"><dt className="text-mist">Credits</dt><dd className="text-gold-light">{offer?.credits} cr</dd></div>
              <div className="flex justify-between"><dt className="text-mist">Mode</dt><dd className="text-cream">{offer?.mode === 'online' ? 'Online' : 'On-campus'}</dd></div>
            </dl>
          </div>

          {/* Actions */}
          {booking?.status === 'Booked' && (
            <div className="card space-y-2 p-5">
              <h3 className="mb-1 text-sm font-semibold text-cream">Actions</h3>
              <a href={`https://meet.google.com/ss-${booking.id.slice(-6)}`} target="_blank" rel="noreferrer" className="btn-gold flex w-full items-center justify-center gap-2 !py-2.5 text-xs"><Video size={14} /> Join Video Call</a>
              <Link to="/app/messages" className="btn-ghost flex w-full items-center justify-center gap-2 !py-2 text-xs"><MessageSquare size={13} /> Message</Link>
            </div>
          )}
          {booking?.status === 'Completed' && !booking.learnerRating && (
            <div className="card p-5">
              <h3 className="mb-3 text-sm font-semibold text-cream">Rate this session</h3>
              <div className="flex gap-1.5">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button key={n} onClick={() => act(rateBooking(booking.id, n, me.id), `Rated ${n}★ — thank you!`, setToast)} className="rounded-lg p-1.5 text-mist transition hover:text-gold-light">
                    <Star size={18} className={cn(n <= (booking.learnerRating ?? 0) && 'fill-gold text-gold')} />
                  </button>
                ))}
              </div>
            </div>
          )}
          {booking?.learnerRating != null && (
            <div className="card p-4 text-center text-xs text-mist">You rated this session {booking.learnerRating}★</div>
          )}
        </div>
      </div>
      {ToastEl}
    </div>
  )
}
