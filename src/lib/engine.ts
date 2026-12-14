import type { AppState, Booking, LedgerEntry, Offer } from '../types'
import { bookingCode, overlaps, slotKeyFor, slotStartDate, uid } from './utils'

export type EngineResult = { ok: true; state: AppState } | { ok: false; error: string }

export function computeBalance(state: AppState, memberId: string): number {
  return state.ledger.filter((t) => t.memberId === memberId).reduce((s, t) => s + t.amount, 0)
}

function pushTx(state: AppState, tx: Omit<LedgerEntry, 'id' | 'createdAt'>): LedgerEntry[] {
  return [...state.ledger, { ...tx, id: uid('tx'), createdAt: new Date().toISOString() }]
}

function notify(state: AppState, memberId: string, text: string): AppState['notifications'] {
  return [{ id: uid('n'), memberId, text, createdAt: new Date().toISOString(), read: false }, ...state.notifications].slice(0, 50)
}

function slotStartFromKey(offer: Offer, slotKey: string): Date | null {
  const [offerId] = slotKey.split('|')
  if (offerId !== offer.id) return null
  for (const t of offer.slots) {
    const start = slotStartDate(t)
    if (slotKeyFor(offer.id, start) === slotKey) return start
  }
  return null
}

function slotBooked(state: AppState, offerId: string, slotKey: string): boolean {
  return state.bookings.some(
    (b) => b.offerId === offerId && b.slotKey === slotKey && b.status !== 'Cancelled',
  )
}

function activeBookingCount(state: AppState, learnerId: string): number {
  const nowT = Date.now()
  return state.bookings.filter(
    (b) => b.learnerId === learnerId && b.status === 'Booked' && new Date(b.endISO).getTime() > nowT,
  ).length
}

const fail = (error: string): EngineResult => ({ ok: false, error })

/* --------------------------------- BOOK ----------------------------------- */

export function bookSession(state: AppState, offerId: string, slotKey: string, learnerId: string): EngineResult {
  const offer = state.offers.find((o) => o.id === offerId)
  if (!offer) return fail('Offer not found.')
  if (offer.mentorId === learnerId) return fail('You cannot book your own offer.')

  const start = slotStartFromKey(offer, slotKey)
  if (!start) return fail('Invalid time slot.')
  if (start.getTime() <= Date.now()) return fail('This slot is in the past.')
  if (slotBooked(state, offerId, slotKey)) return fail('This slot is already booked.')

  const end = new Date(start.getTime() + offer.durationMin * 60000)
  const balance = computeBalance(state, learnerId)
  if (balance < offer.credits)
    return fail(`Insufficient credits. You need ${offer.credits} but have ${balance}.`)

  if (activeBookingCount(state, learnerId) >= 3)
    return fail('Maximum 3 active bookings allowed. Complete or cancel one first.')

  const clash = state.bookings.find(
    (b) =>
      b.learnerId === learnerId &&
      b.status === 'Booked' &&
      overlaps(start.getTime(), end.getTime(), new Date(b.startISO).getTime(), new Date(b.endISO).getTime()),
  )
  if (clash) return fail(`Overlaps with your existing booking ${clash.id}.`)

  const booking: Booking = {
    id: bookingCode(),
    offerId,
    learnerId,
    mentorId: offer.mentorId,
    slotKey,
    startISO: start.toISOString(),
    endISO: end.toISOString(),
    credits: offer.credits,
    status: 'Booked',
    createdAt: new Date().toISOString(),
  }
  const mentorName = state.members.find((m) => m.id === offer.mentorId)?.name ?? 'mentor'
  const learnerName = state.members.find((m) => m.id === learnerId)?.name ?? 'A learner'
  const when = `${start.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })} at ${start.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`

  return {
    ok: true,
    state: {
      ...state,
      bookings: [...state.bookings, booking],
      ledger: pushTx(state, {
        memberId: learnerId,
        type: 'Booking Deduction',
        amount: -offer.credits,
        bookingId: booking.id,
        note: `Booked "${offer.title}" with ${mentorName}`,
      }),
      notifications: [
        ...notify(state, learnerId, `Booking confirmed: "${offer.title}" on ${when} (${booking.id}).`),
        ...notify(state, offer.mentorId, `New booking: ${learnerName} booked "${offer.title}" on ${when}.`),
      ].slice(0, 50),
    },
  }
}

/* -------------------------------- CANCEL --------------------------------- */

export function cancelSession(state: AppState, bookingId: string, actorId: string): EngineResult {
  const b = state.bookings.find((x) => x.id === bookingId)
  if (!b) return fail('Booking not found.')
  if (b.learnerId !== actorId && b.mentorId !== actorId)
    return fail('Only the learner or mentor can cancel.')
  if (b.status === 'Cancelled') return fail('Booking is already cancelled.')
  if (b.status === 'Completed') return fail('Completed sessions cannot be cancelled.')

  const hours = (new Date(b.startISO).getTime() - Date.now()) / 3600000
  const refund = hours >= 2 ? b.credits : Math.floor(b.credits * 0.5)
  const offer = state.offers.find((o) => o.id === b.offerId)
  const actorName = state.members.find((m) => m.id === actorId)?.name ?? 'A member'
  const otherId = actorId === b.learnerId ? b.mentorId : b.learnerId

  return {
    ok: true,
    state: {
      ...state,
      bookings: state.bookings.map((x) =>
        x.id === b.id ? { ...x, status: 'Cancelled' as const, cancelledAt: new Date().toISOString() } : x,
      ),
      ledger: refund > 0
        ? pushTx(state, {
            memberId: b.learnerId,
            type: 'Cancellation Refund',
            amount: refund,
            bookingId: b.id,
            note: `Refund (${hours >= 2 ? '100%' : '50%'}) for cancelled "${offer?.title ?? 'session'}"`,
          })
        : state.ledger,
      notifications: [
        ...notify(state, b.learnerId, `Booking ${b.id} cancelled by ${actorName}. Refunded ${refund} credit${refund === 1 ? '' : 's'}.`),
        ...notify(state, otherId, `Booking ${b.id} ("${offer?.title ?? 'session'}") was cancelled.`),
      ].slice(0, 50),
    },
  }
}

/* -------------------------------- COMPLETE -------------------------------- */

export function completeSession(state: AppState, bookingId: string, actorId: string): EngineResult {
  const b = state.bookings.find((x) => x.id === bookingId)
  if (!b) return fail('Booking not found.')
  if (b.mentorId !== actorId) return fail('Only the mentor can complete this session.')
  if (b.status === 'Cancelled') return fail('A cancelled session cannot be completed.')
  if (b.status === 'Completed') return fail('Session is already completed.')
  if (new Date(b.startISO).getTime() > Date.now()) return fail('Session has not started yet.')

  const offer = state.offers.find((o) => o.id === b.offerId)
  const learnerName = state.members.find((m) => m.id === b.learnerId)?.name ?? 'Learner'

  return {
    ok: true,
    state: {
      ...state,
      bookings: state.bookings.map((x) =>
        x.id === b.id ? { ...x, status: 'Completed' as const, completedAt: new Date().toISOString() } : x,
      ),
      ledger: pushTx(state, {
        memberId: b.mentorId,
        type: 'Mentor Earnings',
        amount: b.credits,
        bookingId: b.id,
        note: `Earned ${b.credits} credit${b.credits === 1 ? '' : 's'} from ${learnerName} — "${offer?.title ?? 'session'}"`,
      }),
      notifications: [
        ...notify(state, b.mentorId, `Session ${b.id} completed — you earned ${b.credits} credit${b.credits === 1 ? '' : 's'}!`),
        ...notify(state, b.learnerId, `Your session "${offer?.title ?? ''}" (${b.id}) was marked completed. Rate your mentor!`),
      ].slice(0, 50),
    },
  }
}

/* ---------------------------------- RATE ---------------------------------- */

export function rateSession(state: AppState, bookingId: string, rating: number, actorId: string): EngineResult {
  const b = state.bookings.find((x) => x.id === bookingId)
  if (!b) return fail('Booking not found.')
  if (b.learnerId !== actorId) return fail('Only the learner can rate.')
  if (b.status !== 'Completed') return fail('You can only rate completed sessions.')
  if (b.rating !== undefined) return fail('You already rated this session.')
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return fail('Rating must be between 1 and 5.')

  const mentorId = b.mentorId
  return {
    ok: true,
    state: {
      ...state,
      bookings: state.bookings.map((x) => (x.id === b.id ? { ...x, rating } : x)),
      notifications: notify(state, mentorId, `You received a ${rating}-star rating for booking ${b.id}.`),
    },
  }
}

/* ------------------------------- CREATE OFFER ----------------------------- */

export function createOfferState(
  state: AppState,
  data: Omit<Offer, 'id' | 'createdAt' | 'mentorId'>,
  actorId: string,
): EngineResult {
  if (!data.title.trim() || !data.description.trim())
    return fail('Title and description are required.')
  if (!Number.isInteger(data.credits) || data.credits < 1 || data.credits > 5)
    return fail('Credit cost must be a whole number between 1 and 5.')
  if (data.durationMin < 15 || data.durationMin > 480)
    return fail('Duration must be between 15 and 480 minutes.')
  const validSlots = data.slots.filter((t) => slotStartDate(t).getTime() > Date.now())
  if (!validSlots.length) return fail('At least one valid future time slot is required.')

  const offer: Offer = {
    ...data,
    mentorId: actorId,
    id: uid('o'),
    createdAt: new Date().toISOString(),
    slots: validSlots,
  }
  return {
    ok: true,
    state: {
      ...state,
      offers: [...state.offers, offer],
      notifications: notify(state, actorId, `Your new offer "${offer.title}" is now live in the marketplace.`),
    },
  }
}
