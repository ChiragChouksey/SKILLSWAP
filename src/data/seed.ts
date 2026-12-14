import type { AppState, Booking, LedgerEntry, Member, Offer, SlotTemplate } from '../types'
import { bookingCode, slotKeyFor, uid } from '../lib/utils'

const now = new Date()
const daysAgo = (n: number, h = 16, m = 0) => {
  const d = new Date(now)
  d.setDate(d.getDate() - n)
  d.setHours(h, m, 0, 0)
  return d
}
const iso = (d: Date) => d.toISOString()

const slots = (...defs: [number, number, number][]): SlotTemplate[] =>
  defs.map(([dayOffset, hour, minute]) => ({ dayOffset, hour, minute }))

const COMMON = slots(
  [0, 10, 0], [1, 15, 0], [1, 18, 30], [2, 11, 0],
  [3, 16, 0], [4, 10, 30], [5, 17, 0], [6, 14, 0],
)

const members: Member[] = [
  { id: 'm-chirag', name: 'Chirag Chouksey', college: 'IIITDM Jabalpur', title: 'Python & Full-Stack Developer', color: '#D6B56D', createdAt: iso(now) },
  { id: 'm-rahul', name: 'Rahul Sharma', college: 'IIITDM Jabalpur', title: 'Aspiring Data Analyst', color: '#7FB3D5', createdAt: iso(now) },
  { id: 'm-priya', name: 'Priya Verma', college: 'IIITDM Jabalpur', title: 'UI/UX Designer', color: '#E8A0BF', createdAt: iso(now) },
  { id: 'm-aman', name: 'Aman Patel', college: 'IIITDM Jabalpur', title: 'Machine Learning Enthusiast', color: '#9BD4A0', createdAt: iso(now) },
  { id: 'm-neha', name: 'Neha Singh', college: 'IIITDM Jabalpur', title: 'Public Speaker & Writer', color: '#C9A0E8', createdAt: iso(now) },
]

const offers: Offer[] = [
  { id: 'o-figma', mentorId: 'm-priya', title: 'Figma UI/UX Design', category: 'Design', level: 'Intermediate', durationMin: 60, credits: 4, description: 'Master frames, auto-layout, prototyping and design handoff in Figma. Bring your curiosity — leave with a portfolio-ready flow.', slots: COMMON, createdAt: iso(now) },
  { id: 'o-python', mentorId: 'm-chirag', title: 'Python for Beginners', category: 'Programming', level: 'Beginner', durationMin: 45, credits: 3, description: 'Variables, loops, functions and real mini-projects. No prior experience needed — just bring a laptop.', slots: COMMON, createdAt: iso(now) },
  { id: 'o-ml', mentorId: 'm-aman', title: 'Machine Learning Basics', category: 'Data & AI', level: 'Advanced', durationMin: 90, credits: 5, description: 'Supervised learning, model evaluation and a hands-on first model. For students ready to go beyond tutorials.', slots: COMMON, createdAt: iso(now) },
  { id: 'o-speaking', mentorId: 'm-neha', title: 'Public Speaking Mastery', category: 'Business', level: 'Intermediate', durationMin: 60, credits: 3, description: 'Voice, posture, storytelling and stage confidence. Includes live practice drills and honest feedback.', slots: COMMON, createdAt: iso(now) },
  { id: 'o-excel', mentorId: 'm-rahul', title: 'Excel & Data Analytics', category: 'Data & AI', level: 'Beginner', durationMin: 45, credits: 2, description: 'Formulas, pivot tables, charts and cleanup tricks that make coursework and internships easier.', slots: COMMON, createdAt: iso(now) },
  { id: 'o-photoshop', mentorId: 'm-priya', title: 'Photoshop for Creatives', category: 'Creative Arts', level: 'Beginner', durationMin: 60, credits: 2, description: 'Layers, masking, colour grading and poster design. Perfect for fest banners and social media creatives.', slots: COMMON, createdAt: iso(now) },
  { id: 'o-react', mentorId: 'm-chirag', title: 'React & Modern Web Dev', category: 'Programming', level: 'Intermediate', durationMin: 90, credits: 5, description: 'Components, hooks, routing and state — build a real portfolio app together, step by step.', slots: COMMON, createdAt: iso(now) },
  { id: 'o-sql', mentorId: 'm-aman', title: 'SQL & Databases', category: 'Data & AI', level: 'Beginner', durationMin: 60, credits: 2, description: 'Select, join, group-by and schema design using a friendly visual tool. Great prep for placements.', slots: COMMON, createdAt: iso(now) },
  { id: 'o-writing', mentorId: 'm-neha', title: 'Creative Writing Workshop', category: 'Languages', level: 'Advanced', durationMin: 75, credits: 4, description: 'Voice, structure, editing and publishing. Bring a draft and leave with sharper sentences.', slots: COMMON, createdAt: iso(now) },
  { id: 'o-marketing', mentorId: 'm-rahul', title: 'Digital Marketing Fundamentals', category: 'Business', level: 'Beginner', durationMin: 60, credits: 3, description: 'SEO, social strategy, funnels and analytics — the complete starter kit for campus startups.', slots: COMMON, createdAt: iso(now) },
  { id: 'o-designsys', mentorId: 'm-priya', title: 'Design Systems & Tokens', category: 'Design', level: 'Advanced', durationMin: 90, credits: 5, description: 'Colour tokens, spacing scales and component libraries. For designers ready to think in systems.', slots: COMMON, createdAt: iso(now) },
  { id: 'o-java', mentorId: 'm-chirag', title: 'Java Programming', category: 'Programming', level: 'Intermediate', durationMin: 60, credits: 4, description: 'OOP, collections and problem-solving patterns with LeetCode-style practice.', slots: COMMON, createdAt: iso(now) },
  { id: 'o-spanish', mentorId: 'm-neha', title: 'Spanish Conversation', category: 'Languages', level: 'Beginner', durationMin: 45, credits: 2, description: 'Everyday conversation, pronunciation drills and cultural context. Habla español conmigo.', slots: COMMON, createdAt: iso(now) },
  { id: 'o-git', mentorId: 'm-aman', title: 'Git & DevOps Basics', category: 'Programming', level: 'Beginner', durationMin: 45, credits: 1, description: 'Commits, branches, merges and GitHub workflows — the survival kit for every developer.', slots: COMMON, createdAt: iso(now) },
]

interface SeedBookingSpec {
  offerId: string
  learnerId: string
  start: Date
  durationMin: number
  credits: number
  status: Booking['status']
  rating?: number
  createdDaysAgo: number
  completedDaysAgo?: number
  cancelledDaysAgo?: number
  cancelRefund?: number
}

// All seed bookings are in the past. Financial flows are deliberately balanced in
// equal-credit pairs so every member's net position is zero — each member still
// starts with exactly 10 credits while having realistic ledger history, ratings
// and completed sessions to demo.
const specs: SeedBookingSpec[] = [
  // chirag <-> priya @ 4 credits (Figma / Java)
  { offerId: 'o-figma', learnerId: 'm-chirag', start: daysAgo(6, 16), durationMin: 60, credits: 4, status: 'Completed', rating: 5, createdDaysAgo: 7, completedDaysAgo: 6 },
  { offerId: 'o-java', learnerId: 'm-priya', start: daysAgo(5, 11), durationMin: 60, credits: 4, status: 'Completed', rating: 4, createdDaysAgo: 6, completedDaysAgo: 5 },
  // chirag <-> neha @ 3 credits (Python / Public Speaking)
  { offerId: 'o-python', learnerId: 'm-neha', start: daysAgo(4, 15), durationMin: 45, credits: 3, status: 'Completed', rating: 5, createdDaysAgo: 5, completedDaysAgo: 4 },
  { offerId: 'o-speaking', learnerId: 'm-chirag', start: daysAgo(3, 10), durationMin: 60, credits: 3, status: 'Completed', rating: 4, createdDaysAgo: 4, completedDaysAgo: 3 },
  // aman <-> priya @ 5 credits (Design Systems / Machine Learning)
  { offerId: 'o-designsys', learnerId: 'm-aman', start: daysAgo(6, 10), durationMin: 90, credits: 5, status: 'Completed', rating: 5, createdDaysAgo: 7, completedDaysAgo: 6 },
  { offerId: 'o-ml', learnerId: 'm-priya', start: daysAgo(2, 14), durationMin: 90, credits: 5, status: 'Completed', rating: 5, createdDaysAgo: 3, completedDaysAgo: 2 },
  // rahul <-> aman @ 2 credits (SQL / Excel)
  { offerId: 'o-sql', learnerId: 'm-rahul', start: daysAgo(5, 17), durationMin: 60, credits: 2, status: 'Completed', rating: 4, createdDaysAgo: 6, completedDaysAgo: 5 },
  { offerId: 'o-excel', learnerId: 'm-aman', start: daysAgo(3, 12), durationMin: 45, credits: 2, status: 'Completed', rating: 3, createdDaysAgo: 4, completedDaysAgo: 3 },
  // cancelled demos — 100% refunds keep balances neutral
  { offerId: 'o-photoshop', learnerId: 'm-neha', start: daysAgo(2, 16), durationMin: 60, credits: 2, status: 'Cancelled', createdDaysAgo: 4, cancelledDaysAgo: 3, cancelRefund: 2 },
  { offerId: 'o-marketing', learnerId: 'm-priya', start: daysAgo(1, 11), durationMin: 60, credits: 3, status: 'Cancelled', createdDaysAgo: 3, cancelledDaysAgo: 2, cancelRefund: 3 },
]

export function buildSeedState(): AppState {
  const ledger: LedgerEntry[] = []
  const bookings: Booking[] = []
  const notifications: AppState['notifications'] = []

  members.forEach((m) => {
    ledger.push({
      id: uid('tx'),
      memberId: m.id,
      type: 'Initial Credits',
      amount: 10,
      note: 'Welcome credits',
      createdAt: iso(daysAgo(30)),
    })
  })

  specs.forEach((s) => {
    const offer = offers.find((o) => o.id === s.offerId)!
    const end = new Date(s.start.getTime() + s.durationMin * 60000)
    const createdAt = daysAgo(s.createdDaysAgo, 12)
    const b: Booking = {
      id: bookingCode(),
      offerId: s.offerId,
      learnerId: s.learnerId,
      mentorId: offer.mentorId,
      slotKey: slotKeyFor(s.offerId, s.start),
      startISO: iso(s.start),
      endISO: iso(end),
      credits: s.credits,
      status: s.status,
      rating: s.rating,
      createdAt: iso(createdAt),
      cancelledAt: s.cancelledDaysAgo ? iso(daysAgo(s.cancelledDaysAgo, 9)) : undefined,
      completedAt: s.completedDaysAgo ? iso(daysAgo(s.completedDaysAgo, s.start.getHours() + 1)) : undefined,
    }
    bookings.push(b)

    ledger.push({
      id: uid('tx'), memberId: s.learnerId, type: 'Booking Deduction',
      amount: -s.credits, bookingId: b.id,
      note: `Booked "${offer.title}"`, createdAt: b.createdAt,
    })
    if (s.status === 'Completed') {
      ledger.push({
        id: uid('tx'), memberId: offer.mentorId, type: 'Mentor Earnings',
        amount: s.credits, bookingId: b.id,
        note: `Earned from "${offer.title}"`, createdAt: b.completedAt!,
      })
    }
    if (s.status === 'Cancelled' && s.cancelRefund) {
      ledger.push({
        id: uid('tx'), memberId: s.learnerId, type: 'Cancellation Refund',
        amount: s.cancelRefund, bookingId: b.id,
        note: `Refund for cancelled "${offer.title}"`, createdAt: b.cancelledAt!,
      })
    }
  })

  // deterministic-ish notification seeds
  notifications.push(
    { id: uid('n'), memberId: 'm-chirag', text: 'Welcome to SkillSwap — you have 10 credits to start.', createdAt: iso(daysAgo(1)), read: false },
    { id: uid('n'), memberId: 'm-priya', text: 'New booking request for "Figma UI/UX Design".', createdAt: iso(daysAgo(2)), read: true },
  )

  return {
    members,
    ledger,
    offers,
    bookings,
    notifications,
    currentMemberId: 'm-chirag',
    seededAt: iso(now),
  }
}

export const STORAGE_KEY = 'skillswap-state-v1'

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return buildSeedState()
    const parsed = JSON.parse(raw) as AppState
    const valid =
      parsed &&
      Array.isArray(parsed.members) && parsed.members.length > 0 &&
      Array.isArray(parsed.offers) && parsed.offers.length > 0 &&
      Array.isArray(parsed.bookings) &&
      Array.isArray(parsed.ledger) &&
      typeof parsed.currentMemberId === 'string' &&
      parsed.members.some((m) => m.id === parsed.currentMemberId)
    if (!valid) return buildSeedState()
    return { ...parsed, notifications: parsed.notifications ?? [] }
  } catch {
    return buildSeedState()
  }
}
