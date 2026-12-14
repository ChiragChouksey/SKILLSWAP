import type { AppState, Booking, CommunityEvent, LedgerEntry, Member, Offer } from '../types'
import { bookingCode, overlaps, slotKeyFor, slotStartDate, uid } from './utils'

export type EngineResult = { ok: true; state: AppState; bookingId?: string } | { ok: false; error: string }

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
    bookingId: booking.id,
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
  if (data.durationMin !== 30 && data.durationMin !== 60)
    return fail('Duration must be either 30 or 60 minutes.')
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

/* ======================= community / matching layer ======================= */

export function requestMatch(state: AppState, fromId: string, toId: string, note?: string): EngineResult {
  if (fromId === toId) return fail('You cannot match with yourself.')
  if (!state.members.some((m) => m.id === toId)) return fail('Member not found.')
  const existing = state.matches.find(
    (m) =>
      (m.fromId === fromId && m.toId === toId) || (m.fromId === toId && m.toId === fromId),
  )
  if (existing && existing.status !== 'rejected')
    return fail(existing.status === 'accepted' ? 'You are already matched.' : 'A match request is already pending.')
  const match = { id: uid('mt'), fromId, toId, note, status: 'pending' as const, createdAt: new Date().toISOString() }
  const fromName = state.members.find((m) => m.id === fromId)?.name ?? 'Someone'
  return {
    ok: true,
    state: {
      ...state,
      matches: existing
        ? state.matches.map((m) => (m.id === existing.id ? { ...match, id: existing.id } : m))
        : [...state.matches, match],
      notifications: notify(state, toId, `${fromName} sent you a SkillSwap match request${note ? `: "${note}"` : '.'}`),
    },
  }
}

export function respondMatch(state: AppState, matchId: string, actorId: string, accept: boolean): EngineResult {
  const m = state.matches.find((x) => x.id === matchId)
  if (!m) return fail('Match not found.')
  if (m.toId !== actorId) return fail('Only the recipient can respond.')
  if (m.status !== 'pending') return fail('This request was already answered.')
  const actorName = state.members.find((x) => x.id === actorId)?.name ?? 'Someone'
  return {
    ok: true,
    state: {
      ...state,
      matches: state.matches.map((x) =>
        x.id === matchId ? { ...x, status: accept ? ('accepted' as const) : ('rejected' as const) } : x,
      ),
      notifications: notify(
        state,
        m.fromId,
        accept ? `${actorName} accepted your match request — start chatting!` : `${actorName} declined your match request.`,
      ),
    },
  }
}

export function cancelMatchRequest(state: AppState, matchId: string, actorId: string): EngineResult {
  const m = state.matches.find((x) => x.id === matchId)
  if (!m) return fail('Match not found.')
  if (m.fromId !== actorId) return fail('Only the sender can cancel a request.')
  if (m.status !== 'pending') return fail('Only pending requests can be cancelled.')
  return {
    ok: true,
    state: { ...state, matches: state.matches.filter((x) => x.id !== matchId) },
  }
}

export function sendChatMessage(state: AppState, matchId: string, senderId: string, text: string): EngineResult {
  const m = state.matches.find((x) => x.id === matchId)
  if (!m) return fail('Conversation not found.')
  if (m.status !== 'accepted') return fail('Accept the match before chatting.')
  if (m.fromId !== senderId && m.toId !== senderId) return fail('Not a participant.')
  const trimmed = text.trim()
  if (!trimmed) return fail('Message cannot be empty.')
  if (trimmed.length > 2000) return fail('Message too long (max 2000 chars).')
  const msg = { id: uid('msg'), matchId, senderId, text: trimmed, createdAt: new Date().toISOString(), read: false }
  const recipient = senderId === m.fromId ? m.toId : m.fromId
  const senderName = state.members.find((x) => x.id === senderId)?.name ?? 'Someone'
  return {
    ok: true,
    state: {
      ...state,
      messages: [...state.messages, msg],
      notifications: notify(state, recipient, `New message from ${senderName}: "${trimmed.slice(0, 60)}${trimmed.length > 60 ? '…' : ''}"`),
    },
  }
}

export function markChatRead(state: AppState, matchId: string, readerId: string): AppState {
  return {
    ...state,
    messages: state.messages.map((msg) =>
      msg.matchId === matchId && msg.senderId !== readerId && !msg.read
        ? { ...msg, read: true }
        : msg,
    ),
  }
}

/* ------------------------------ activity feed ----------------------------- */

export function createPost(state: AppState, memberId: string, text: string, tag?: string): EngineResult {
  const trimmed = text.trim()
  if (!trimmed) return fail('Post cannot be empty.')
  if (trimmed.length > 500) return fail('Post too long (max 500 chars).')
  const post = { id: uid('p'), memberId, text: trimmed, tag, createdAt: new Date().toISOString(), likes: [] as string[] }
  return { ok: true, state: { ...state, posts: [post, ...state.posts] } }
}

export function toggleLikePost(state: AppState, postId: string, memberId: string): EngineResult {
  const p = state.posts.find((x) => x.id === postId)
  if (!p) return fail('Post not found.')
  const liked = p.likes.includes(memberId)
  return {
    ok: true,
    state: {
      ...state,
      posts: state.posts.map((x) =>
        x.id === postId
          ? { ...x, likes: liked ? x.likes.filter((id) => id !== memberId) : [...x.likes, memberId] }
          : x,
      ),
    },
  }
}

export function moderatePost(state: AppState, postId: string, hidden: boolean): EngineResult {
  if (!state.posts.some((x) => x.id === postId)) return fail('Post not found.')
  return {
    ok: true,
    state: { ...state, posts: state.posts.map((x) => (x.id === postId ? { ...x, hidden } : x)) },
  }
}

/* ------------------------------ circles/groups ----------------------------- */

function toggleMemberList(list: string[], id: string, add: boolean): string[] {
  return add ? (list.includes(id) ? list : [...list, id]) : list.filter((x) => x !== id)
}

export function joinCircle(state: AppState, circleId: string, memberId: string): EngineResult {
  const c = state.circles.find((x) => x.id === circleId)
  if (!c) return fail('Circle not found.')
  const joined = !c.memberIds.includes(memberId)
  const memberName = state.members.find((m) => m.id === memberId)?.name ?? 'Someone'
  return {
    ok: true,
    state: {
      ...state,
      circles: state.circles.map((x) => (x.id === circleId ? { ...x, memberIds: toggleMemberList(x.memberIds, memberId, joined) } : x)),
      notifications: joined ? notify(state, c.createdBy, `${memberName} joined your circle "${c.name}".`) : state.notifications,
    },
  }
}

export function createCircle(state: AppState, memberId: string, data: { name: string; description: string; category: string }): EngineResult {
  if (!data.name.trim() || !data.description.trim()) return fail('Name and description are required.')
  const circle = { id: uid('c'), name: data.name.trim(), description: data.description.trim(), category: data.category, memberIds: [memberId], createdBy: memberId, createdAt: new Date().toISOString() }
  return { ok: true, state: { ...state, circles: [circle, ...state.circles] } }
}

export function joinGroup(state: AppState, groupId: string, memberId: string): EngineResult {
  const g = state.groups.find((x) => x.id === groupId)
  if (!g) return fail('Group not found.')
  return {
    ok: true,
    state: { ...state, groups: state.groups.map((x) => (x.id === groupId ? { ...x, memberIds: toggleMemberList(x.memberIds, memberId, !x.memberIds.includes(memberId)) } : x)) },
  }
}

export function createGroup(state: AppState, memberId: string, data: { name: string; description: string; topic: string; nextMeetingISO: string }): EngineResult {
  if (!data.name.trim() || !data.description.trim()) return fail('Name and description are required.')
  if (!data.nextMeetingISO || new Date(data.nextMeetingISO).getTime() <= Date.now()) return fail('Pick a future meeting time.')
  const group = { id: uid('g'), name: data.name.trim(), description: data.description.trim(), topic: data.topic, memberIds: [memberId], nextMeetingISO: data.nextMeetingISO, createdBy: memberId, createdAt: new Date().toISOString() }
  return { ok: true, state: { ...state, groups: [group, ...state.groups] } }
}

/* -------------------------------- events ---------------------------------- */

export function rsvpEvent(state: AppState, eventId: string, memberId: string): EngineResult {
  const e = state.events.find((x) => x.id === eventId)
  if (!e) return fail('Event not found.')
  const joined = !e.attendeeIds.includes(memberId)
  const memberName = state.members.find((m) => m.id === memberId)?.name ?? 'Someone'
  return {
    ok: true,
    state: {
      ...state,
      events: state.events.map((x) => (x.id === eventId ? { ...x, attendeeIds: toggleMemberList(x.attendeeIds, memberId, joined) } : x)),
      notifications: joined ? notify(state, e.organizerId, `${memberName} RSVP'd to "${e.title}".`) : state.notifications,
    },
  }
}

export function createEvent(state: AppState, memberId: string, data: { title: string; description: string; type: CommunityEvent['type']; dateISO: string; location: string }): EngineResult {
  if (!data.title.trim() || !data.description.trim() || !data.location.trim()) return fail('Title, description and location are required.')
  if (!data.dateISO || new Date(data.dateISO).getTime() <= Date.now()) return fail('Event must be in the future.')
  const event = { id: uid('e'), title: data.title.trim(), description: data.description.trim(), type: data.type, dateISO: data.dateISO, location: data.location.trim(), organizerId: memberId, attendeeIds: [memberId], createdAt: new Date().toISOString() }
  return { ok: true, state: { ...state, events: [event, ...state.events] } }
}

/* ------------------------------- bookmarks -------------------------------- */

export function toggleBookmark(state: AppState, memberId: string, itemType: 'offer' | 'resource' | 'circle' | 'event' | 'group', itemId: string): EngineResult {
  const exists = state.bookmarks.find((b) => b.memberId === memberId && b.itemType === itemType && b.itemId === itemId)
  return {
    ok: true,
    state: {
      ...state,
      bookmarks: exists
        ? state.bookmarks.filter((b) => b.id !== exists.id)
        : [...state.bookmarks, { id: uid('b'), memberId, itemType, itemId, createdAt: new Date().toISOString() }],
    },
  }
}

/* ------------------------------ learning layer ---------------------------- */

export function addGoal(state: AppState, memberId: string, data: { title: string; skill: string; targetHours: number; deadline?: string }): EngineResult {
  if (!data.title.trim() || !data.skill.trim()) return fail('Title and skill are required.')
  if (!Number.isFinite(data.targetHours) || data.targetHours <= 0) return fail('Target hours must be positive.')
  const goal = { id: uid('gl'), memberId, title: data.title.trim(), skill: data.skill.trim(), targetHours: data.targetHours, doneHours: 0, deadline: data.deadline, createdAt: new Date().toISOString() }
  return { ok: true, state: { ...state, goals: [goal, ...state.goals] } }
}

export function logGoalHours(state: AppState, goalId: string, memberId: string, hours: number): EngineResult {
  const g = state.goals.find((x) => x.id === goalId)
  if (!g) return fail('Goal not found.')
  if (g.memberId !== memberId) return fail('Not your goal.')
  if (!Number.isFinite(hours) || hours <= 0) return fail('Hours must be positive.')
  return {
    ok: true,
    state: {
      ...state,
      goals: state.goals.map((x) =>
        x.id === goalId ? { ...x, doneHours: Math.min(x.targetHours, +(x.doneHours + hours).toFixed(1)) } : x,
      ),
    },
  }
}

export function addRoadmap(state: AppState, memberId: string, data: { title: string; skill: string; steps: string[]; aiGenerated?: boolean }): EngineResult {
  if (!data.title.trim() || !data.skill.trim()) return fail('Title and skill are required.')
  const clean = data.steps.map((s) => s.trim()).filter(Boolean)
  if (!clean.length) return fail('Add at least one step.')
  const roadmap = { id: uid('rm'), memberId, title: data.title.trim(), skill: data.skill.trim(), steps: clean.map((title) => ({ title, done: false })), aiGenerated: !!data.aiGenerated, createdAt: new Date().toISOString() }
  return { ok: true, state: { ...state, roadmaps: [roadmap, ...state.roadmaps] } }
}

export function toggleRoadmapStep(state: AppState, roadmapId: string, stepIndex: number, memberId: string): EngineResult {
  const rm = state.roadmaps.find((x) => x.id === roadmapId)
  if (!rm) return fail('Roadmap not found.')
  if (rm.memberId !== memberId) return fail('Not your roadmap.')
  if (stepIndex < 0 || stepIndex >= rm.steps.length) return fail('Invalid step.')
  return {
    ok: true,
    state: {
      ...state,
      roadmaps: state.roadmaps.map((x) =>
        x.id === roadmapId
          ? { ...x, steps: x.steps.map((s, i) => (i === stepIndex ? { ...s, done: !s.done } : s)) }
          : x,
      ),
    },
  }
}

export function removeRoadmap(state: AppState, roadmapId: string, memberId: string): EngineResult {
  const rm = state.roadmaps.find((x) => x.id === roadmapId)
  if (!rm) return fail('Roadmap not found.')
  if (rm.memberId !== memberId) return fail('Not your roadmap.')
  return { ok: true, state: { ...state, roadmaps: state.roadmaps.filter((x) => x.id !== roadmapId) } }
}

export function updateProfile(state: AppState, memberId: string, patch: Partial<Pick<Member, 'bio' | 'skillsOffered' | 'skillsWanted' | 'interests' | 'year' | 'title'>>): EngineResult {
  return {
    ok: true,
    state: {
      ...state,
      members: state.members.map((m) => (m.id === memberId ? { ...m, ...patch } : m)),
    },
  }
}

/* -------------------------------- AI chat ---------------------------------- */

export function appendAIMessage(state: AppState, memberId: string, msg: { role: 'user' | 'model'; text: string }): AppState {
  const history = state.aiChats[memberId] ?? []
  const next = [...history, { id: uid('ai'), role: msg.role, text: msg.text, ts: Date.now() }].slice(-100)
  return { ...state, aiChats: { ...state.aiChats, [memberId]: next } }
}

export function clearAIChat(state: AppState, memberId: string): AppState {
  const chats = { ...state.aiChats }
  delete chats[memberId]
  return { ...state, aiChats: chats }
}

/* --------------------------- session workspace ---------------------------- */

export function updateBookingNotes(state: AppState, bookingId: string, actorId: string, notes: string): EngineResult {
  const b = state.bookings.find((x) => x.id === bookingId)
  if (!b) return fail('Booking not found.')
  if (b.learnerId !== actorId && b.mentorId !== actorId) return fail('Not your session.')
  if (notes.length > 2000) return fail('Notes too long.')
  return {
    ok: true,
    state: { ...state, bookings: state.bookings.map((x) => (x.id === bookingId ? { ...x, notes } : x)) },
  }
}

export function removeGoal(state: AppState, goalId: string, memberId: string): EngineResult {
  const g = state.goals.find((x) => x.id === goalId)
  if (!g) return fail('Goal not found.')
  if (g.memberId !== memberId) return fail('Not your goal.')
  return { ok: true, state: { ...state, goals: state.goals.filter((x) => x.id !== goalId) } }
}
