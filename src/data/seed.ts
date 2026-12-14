import type {
  ActivityPost, AppState, Booking, Circle, CommunityEvent, LearningGoal,
  LedgerEntry, Match, Member, Offer, Resource, Roadmap, SlotTemplate, StudyGroup,
} from '../types'
import { bookingCode, slotKeyFor, slotStartDate, uid } from '../lib/utils'

const now = new Date()
const daysAgo = (n: number, h = 16, m = 0) => {
  const d = new Date(now)
  d.setDate(d.getDate() - n)
  d.setHours(h, m, 0, 0)
  return d
}
const daysAhead = (n: number, h = 16, m = 0) => {
  const d = new Date(now)
  d.setDate(d.getDate() + n)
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
  { id: 'm-chirag', name: 'Chirag Chouksey', college: 'Physics Wallah Institute of Innovation', title: 'Python & Full-Stack Developer', color: '#D6B56D', bio: 'CSE (AI/ML) undergrad who loves turning ideas into working software. Teaching Python so others can skip my mistakes.', skillsOffered: ['Python', 'React', 'Java', 'DSA'], skillsWanted: ['UI/UX Design', 'Public Speaking', 'Spanish'], interests: ['Startups', 'Open Source', 'Robotics'], year: '3rd Year', createdAt: iso(now) },
  { id: 'm-rahul', name: 'Rahul Sharma', college: 'IIITDM Jabalpur', title: 'Aspiring Data Analyst', color: '#7FB3D5', bio: 'ECE student obsessed with spreadsheets, dashboards and placement prep.', skillsOffered: ['Excel', 'SQL', 'Digital Marketing'], skillsWanted: ['Machine Learning', 'Figma', 'Public Speaking'], interests: ['Analytics', 'Cricket', 'Finance'], year: '2nd Year', createdAt: iso(now) },
  { id: 'm-priya', name: 'Priya Verma', college: 'IIITDM Jabalpur', title: 'UI/UX Designer', color: '#E8A0BF', bio: 'Design nerd. I believe every pixel should earn its place. Portfolio in progress, Figma in love.', skillsOffered: ['Figma', 'Photoshop', 'Design Systems'], skillsWanted: ['React', 'Machine Learning', 'Creative Writing'], interests: ['Typography', 'Photography', 'Movies'], year: '3rd Year', createdAt: iso(now) },
  { id: 'm-aman', name: 'Aman Patel', college: 'IIITDM Jabalpur', title: 'Machine Learning Enthusiast', color: '#9BD4A0', bio: 'Kaggle grinder and git evangelist. If it compiles, I can teach it.', skillsOffered: ['Machine Learning', 'SQL', 'Git & DevOps'], skillsWanted: ['UI/UX Design', 'Spanish', 'Music'], interests: ['AI Research', 'Chess', 'Hiking'], year: '4th Year', createdAt: iso(now) },
  { id: 'm-neha', name: 'Neha Singh', college: 'IIITDM Jabalpur', title: 'Public Speaker & Writer', color: '#C9A0E8', bio: 'Debate captain turned writer. I teach voice, and I learn code.', skillsOffered: ['Public Speaking', 'Creative Writing', 'Spanish'], skillsWanted: ['Python', 'React', 'Excel'], interests: ['Literature', 'Debate', 'Travel'], year: '2nd Year', createdAt: iso(now) },
]

const offers: Offer[] = [
  { id: 'o-figma', mentorId: 'm-priya', title: 'Figma UI/UX Design', category: 'Design', level: 'Intermediate', durationMin: 60, credits: 4, description: 'Master frames, auto-layout, prototyping and design handoff in Figma. Bring your curiosity — leave with a portfolio-ready flow.', slots: COMMON, createdAt: iso(now) },
  { id: 'o-python', mentorId: 'm-chirag', title: 'Python for Beginners', category: 'Programming', level: 'Beginner', durationMin: 30, credits: 3, description: 'Variables, loops, functions and real mini-projects. No prior experience needed — just bring a laptop.', slots: COMMON, createdAt: iso(now) },
  { id: 'o-ml', mentorId: 'm-aman', title: 'Machine Learning Basics', category: 'Data & AI', level: 'Advanced', durationMin: 60, credits: 5, description: 'Supervised learning, model evaluation and a hands-on first model. For students ready to go beyond tutorials.', slots: COMMON, createdAt: iso(now) },
  { id: 'o-speaking', mentorId: 'm-neha', title: 'Public Speaking Mastery', category: 'Business', level: 'Intermediate', durationMin: 60, credits: 3, description: 'Voice, posture, storytelling and stage confidence. Includes live practice drills and honest feedback.', slots: COMMON, createdAt: iso(now) },
  { id: 'o-excel', mentorId: 'm-rahul', title: 'Excel & Data Analytics', category: 'Data & AI', level: 'Beginner', durationMin: 30, credits: 2, description: 'Formulas, pivot tables, charts and cleanup tricks that make coursework and internships easier.', slots: COMMON, createdAt: iso(now) },
  { id: 'o-photoshop', mentorId: 'm-priya', title: 'Photoshop for Creatives', category: 'Creative Arts', level: 'Beginner', durationMin: 60, credits: 2, description: 'Layers, masking, colour grading and poster design. Perfect for fest banners and social media creatives.', slots: COMMON, createdAt: iso(now) },
  { id: 'o-react', mentorId: 'm-chirag', title: 'React & Modern Web Dev', category: 'Programming', level: 'Intermediate', durationMin: 60, credits: 5, description: 'Components, hooks, routing and state — build a real portfolio app together, step by step.', slots: COMMON, createdAt: iso(now) },
  { id: 'o-sql', mentorId: 'm-aman', title: 'SQL & Databases', category: 'Data & AI', level: 'Beginner', durationMin: 60, credits: 2, description: 'Select, join, group-by and schema design using a friendly visual tool. Great prep for placements.', slots: COMMON, createdAt: iso(now) },
  { id: 'o-writing', mentorId: 'm-neha', title: 'Creative Writing Workshop', category: 'Languages', level: 'Advanced', durationMin: 60, credits: 4, description: 'Voice, structure, editing and publishing. Bring a draft and leave with sharper sentences.', slots: COMMON, createdAt: iso(now) },
  { id: 'o-marketing', mentorId: 'm-rahul', title: 'Digital Marketing Fundamentals', category: 'Business', level: 'Beginner', durationMin: 60, credits: 3, description: 'SEO, social strategy, funnels and analytics — the complete starter kit for campus startups.', slots: COMMON, createdAt: iso(now) },
  { id: 'o-designsys', mentorId: 'm-priya', title: 'Design Systems & Tokens', category: 'Design', level: 'Advanced', durationMin: 60, credits: 5, description: 'Colour tokens, spacing scales and component libraries. For designers ready to think in systems.', slots: COMMON, createdAt: iso(now) },
  { id: 'o-java', mentorId: 'm-chirag', title: 'Java Programming', category: 'Programming', level: 'Intermediate', durationMin: 60, credits: 4, description: 'OOP, collections and problem-solving patterns with LeetCode-style practice.', slots: COMMON, createdAt: iso(now) },
  { id: 'o-spanish', mentorId: 'm-neha', title: 'Spanish Conversation', category: 'Languages', level: 'Beginner', durationMin: 30, credits: 2, description: 'Everyday conversation, pronunciation drills and cultural context. Habla español conmigo.', slots: COMMON, createdAt: iso(now) },
  { id: 'o-git', mentorId: 'm-aman', title: 'Git & DevOps Basics', category: 'Programming', level: 'Beginner', durationMin: 30, credits: 1, description: 'Commits, branches, merges and GitHub workflows — the survival kit for every developer.', slots: COMMON, createdAt: iso(now) },
]

/* ------------------------- community seed data ---------------------------- */

const matches: Match[] = [
  { id: uid('mt'), fromId: 'm-chirag', toId: 'm-priya', note: 'I can teach you Python; you could teach me Figma — perfect swap?', status: 'accepted', createdAt: iso(daysAgo(3)) },
  { id: uid('mt'), fromId: 'm-rahul', toId: 'm-neha', note: 'Want to trade Excel sessions for public speaking practice?', status: 'pending', createdAt: iso(daysAgo(1)) },
  { id: uid('mt'), fromId: 'm-aman', toId: 'm-priya', note: 'I teach ML/SQL, looking for design skills in return.', status: 'pending', createdAt: iso(daysAgo(2)) },
]

const matchById = (from: string, to: string) => matches.find(m => (m.fromId===from&&m.toId===to)||(m.fromId===to&&m.toId===from))
const chiragPriya = matchById('m-chirag','m-priya')!

const messages = [
  { id: uid('msg'), matchId: chiragPriya.id, senderId: 'm-priya', text: 'Hey Chirag! Loved the Python session — your pacing is great.', createdAt: iso(daysAgo(2, 18)), read: true },
  { id: uid('msg'), matchId: chiragPriya.id, senderId: 'm-chirag', text: 'Thanks Priya! Your Figma demo was super clear too. Want to swap next week?', createdAt: iso(daysAgo(2, 19)), read: true },
  { id: uid('msg'), matchId: chiragPriya.id, senderId: 'm-priya', text: 'Deal. I have Thursday evening slots open in my offer.', createdAt: iso(daysAgo(1, 9)), read: false },
]

const posts: ActivityPost[] = [
  { id: uid('p'), memberId: 'm-priya', text: 'Just shipped my first proper design-system audit for a fest website. The token approach is a game changer.', tag: 'win', createdAt: iso(daysAgo(1, 12)), likes: ['m-chirag','m-aman','m-neha'] },
  { id: uid('p'), memberId: 'm-aman', text: 'Study group for ML basics meets tomorrow 5 PM — bringing my notebook with the iris dataset walkthrough.', tag: 'question', createdAt: iso(daysAgo(0, 8)), likes: ['m-rahul'] },
  { id: uid('p'), memberId: 'm-neha', text: 'Completed 5 hours of speaking practice this week. Voice notes > theory, every time.', tag: 'session', createdAt: iso(daysAgo(2, 20)), likes: ['m-chirag','m-priya','m-rahul','m-aman'] },
]

const circles: Circle[] = [
  { id: uid('c'), name: 'Code & Coffee', description: 'Daily programming practice, DSA grind and project jams.', category: 'Programming', memberIds: ['m-chirag','m-aman','m-rahul'], createdBy: 'm-aman', createdAt: iso(daysAgo(10)) },
  { id: uid('c'), name: 'Design Critique Circle', description: 'Weekly portfolio reviews and honest design feedback.', category: 'Design', memberIds: ['m-priya','m-chirag'], createdBy: 'm-priya', createdAt: iso(daysAgo(8)) },
  { id: uid('c'), name: 'Public Speaking League', description: 'Debate drills, extempore rounds and stage confidence.', category: 'Business', memberIds: ['m-neha','m-rahul'], createdBy: 'm-neha', createdAt: iso(daysAgo(6)) },
]

const groups: StudyGroup[] = [
  { id: uid('g'), name: 'Placement Prep Squad', description: 'Aptitude + DS + system design for campus placements.', topic: 'Placements', memberIds: ['m-rahul','m-aman','m-chirag'], nextMeetingISO: daysAhead(2, 17).toISOString(), createdBy: 'm-rahul', createdAt: iso(daysAgo(5)) },
  { id: uid('g'), name: 'Figma Fridays', description: 'Hands-on design challenges every Friday.', topic: 'Design', memberIds: ['m-priya','m-chirag','m-neha'], nextMeetingISO: daysAhead(4, 16).toISOString(), createdBy: 'm-priya', createdAt: iso(daysAgo(4)) },
]

const resources: Resource[] = [
  { id: uid('r'), title: 'Python Crash Course — Cheatsheet', type: 'PDF', category: 'Programming', description: 'One-page syntax and common patterns for quick revision.', uploaderId: 'm-chirag', url: '#', createdAt: iso(daysAgo(6)) },
  { id: uid('r'), title: 'Figma Auto-Layout Masterclass', type: 'Video', category: 'Design', description: '45-min recorded workshop on responsive frames.', uploaderId: 'm-priya', url: '#', createdAt: iso(daysAgo(4)) },
  { id: uid('r'), title: 'SQL Join Visual Guide', type: 'Notes', category: 'Data & AI', description: 'Venn-diagram style explanations of every join type.', uploaderId: 'm-aman', url: '#', createdAt: iso(daysAgo(3)) },
  { id: uid('r'), title: 'Extempore Speaking Prompts', type: 'PDF', category: 'Business', description: '100 prompts for daily speaking practice.', uploaderId: 'm-neha', url: '#', createdAt: iso(daysAgo(2)) },
  { id: uid('r'), title: 'Pivot Tables in 20 Minutes', type: 'Video', category: 'Data & AI', description: 'Excel pivot tables from zero to dashboard.', uploaderId: 'm-rahul', url: '#', createdAt: iso(daysAgo(1)) },
]

const events: CommunityEvent[] = [
  { id: uid('e'), title: 'Hack Night: Build Something Weird', description: '4-hour sprint. Teams of 3. Weirdest useful app wins.', type: 'Meetup', dateISO: daysAhead(3, 18).toISOString(), location: 'Innovation Lab, Block C', organizerId: 'm-chirag', attendeeIds: ['m-aman','m-rahul'], createdAt: iso(daysAgo(2)) },
  { id: uid('e'), title: 'UI/UX Portfolio Review', description: 'Live critique session with Priya. Bring your Figma links.', type: 'Workshop', dateISO: daysAhead(5, 17).toISOString(), location: 'Design Studio, 2nd Floor', organizerId: 'm-priya', attendeeIds: ['m-neha'], createdAt: iso(daysAgo(1)) },
  { id: uid('e'), title: 'ML Paper Reading Circle', description: 'Discuss this week\'s attention-mechanism paper.', type: 'Webinar', dateISO: daysAhead(6, 19).toISOString(), location: 'Online — link in chat', organizerId: 'm-aman', attendeeIds: ['m-rahul','m-chirag'], createdAt: iso(now) },
]

const bookmarks = [
  { id: uid('b'), memberId: 'm-chirag', itemType: 'offer' as const, itemId: 'o-figma', createdAt: iso(daysAgo(2)) },
  { id: uid('b'), memberId: 'm-chirag', itemType: 'resource' as const, itemId: 'r-1', createdAt: iso(daysAgo(1)) },
]

const goals: LearningGoal[] = [
  { id: uid('gl'), memberId: 'm-chirag', title: 'Ship a full-stack portfolio app', skill: 'React', targetHours: 40, doneHours: 14, deadline: daysAhead(21).toISOString().slice(0,10), createdAt: iso(daysAgo(7)) },
  { id: uid('gl'), memberId: 'm-priya', title: 'Master auto-layout & variants', skill: 'Figma', targetHours: 20, doneHours: 11, deadline: daysAhead(14).toISOString().slice(0,10), createdAt: iso(daysAgo(5)) },
]

const roadmaps: Roadmap[] = [
  { id: uid('rm'), memberId: 'm-chirag', title: 'React in 30 Days', skill: 'React', steps: [
    { title: 'JS fundamentals refresh', done: true },
    { title: 'Components & props', done: true },
    { title: 'Hooks (useState, useEffect)', done: false },
    { title: 'React Router', done: false },
    { title: 'Build portfolio app', done: false },
  ], createdAt: iso(daysAgo(7)) },
]

/* ------------------------------ booking seeds ----------------------------- */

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
  { offerId: 'o-python', learnerId: 'm-neha', start: daysAgo(4, 15), durationMin: 30, credits: 3, status: 'Completed', rating: 5, createdDaysAgo: 5, completedDaysAgo: 4 },
  { offerId: 'o-speaking', learnerId: 'm-chirag', start: daysAgo(3, 10), durationMin: 60, credits: 3, status: 'Completed', rating: 4, createdDaysAgo: 4, completedDaysAgo: 3 },
  // aman <-> priya @ 5 credits (Design Systems / Machine Learning)
  { offerId: 'o-designsys', learnerId: 'm-aman', start: daysAgo(6, 10), durationMin: 60, credits: 5, status: 'Completed', rating: 5, createdDaysAgo: 7, completedDaysAgo: 6 },
  { offerId: 'o-ml', learnerId: 'm-priya', start: daysAgo(2, 14), durationMin: 60, credits: 5, status: 'Completed', rating: 5, createdDaysAgo: 3, completedDaysAgo: 2 },
  // rahul <-> aman @ 2 credits (SQL / Excel)
  { offerId: 'o-sql', learnerId: 'm-rahul', start: daysAgo(5, 17), durationMin: 60, credits: 2, status: 'Completed', rating: 4, createdDaysAgo: 6, completedDaysAgo: 5 },
  { offerId: 'o-excel', learnerId: 'm-aman', start: daysAgo(3, 12), durationMin: 30, credits: 2, status: 'Completed', rating: 3, createdDaysAgo: 4, completedDaysAgo: 3 },
  // cancelled demos — 100% refunds keep balances neutral
  { offerId: 'o-photoshop', learnerId: 'm-neha', start: daysAgo(2, 16), durationMin: 60, credits: 2, status: 'Cancelled', createdDaysAgo: 4, cancelledDaysAgo: 3, cancelRefund: 2 },
  { offerId: 'o-marketing', learnerId: 'm-priya', start: daysAgo(1, 11), durationMin: 60, credits: 3, status: 'Cancelled', createdDaysAgo: 3, cancelledDaysAgo: 2, cancelRefund: 3 },
]

// Fully-booked demo offers: every future slot of o-sql & o-excel is taken by an
// equal-credit completed swap pair (rahul <-> aman @ 2cr) so all balances stay at 10.
{
  const fb: [string, string][] = [['o-sql', 'm-rahul'], ['o-excel', 'm-aman']]
  fb.forEach(([oid, lid]) => {
    const offer = offers.find((o) => o.id === oid)!
    offer.slots.forEach((t) => {
      specs.push({
        offerId: oid, learnerId: lid, start: slotStartDate(t),
        durationMin: offer.durationMin, credits: offer.credits,
        status: 'Completed', rating: 4, createdDaysAgo: 0, completedDaysAgo: -1,
      })
    })
  })
}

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

  notifications.push(
    { id: uid('n'), memberId: 'm-chirag', text: 'Welcome to SkillSwap — you have 10 credits to start.', createdAt: iso(daysAgo(1)), read: false },
    { id: uid('n'), memberId: 'm-priya', text: 'Priya Verma accepted your match request — say hello in Messages.', createdAt: iso(daysAgo(1, 10)), read: false },
    { id: uid('n'), memberId: 'm-rahul', text: 'New study group invite: Placement Prep Squad.', createdAt: iso(daysAgo(2)), read: true },
  )

  return {
    members,
    ledger,
    offers,
    bookings,
    notifications,
    matches,
    messages: messages as AppState['messages'],
    posts,
    circles,
    groups,
    resources,
    events,
    bookmarks,
    goals,
    roadmaps,
    aiChats: {},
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
    // merge defaults for fields added in later versions
    const seed = buildSeedState()
    return {
      ...seed,
      ...parsed,
      matches: parsed.matches ?? seed.matches,
      messages: parsed.messages ?? seed.messages,
      posts: parsed.posts ?? seed.posts,
      circles: parsed.circles ?? seed.circles,
      groups: parsed.groups ?? seed.groups,
      resources: parsed.resources ?? seed.resources,
      events: parsed.events ?? seed.events,
      bookmarks: parsed.bookmarks ?? seed.bookmarks,
      goals: parsed.goals ?? seed.goals,
      roadmaps: parsed.roadmaps ?? seed.roadmaps,
      aiChats: parsed.aiChats ?? {},
      notifications: parsed.notifications ?? [],
    }
  } catch {
    return buildSeedState()
  }
}
