import { createContext, useContext, useEffect, useMemo, useReducer, type ReactNode } from 'react'
import type {
  ActivityPost, AppState, Booking, ChatMessage, CommunityEvent,
  LearningGoal, LedgerEntry, Match, Member, Offer, Roadmap,
} from '../types'
import { loadState, buildSeedState, STORAGE_KEY } from '../data/seed'
import * as E from '../lib/engine'
import type { EngineResult } from '../lib/engine'

type Action =
  | { type: 'SET_STATE'; state: AppState }
  | { type: 'SWITCH_MEMBER'; payload: string }
  | { type: 'RESET' }
  | { type: 'READ_NOTIFICATIONS'; payload: string }

type Result = { ok: true; bookingId?: string } | { ok: false; error: string }

interface Store {
  state: AppState
  balanceOf: (memberId: string) => number
  earnedOf: (memberId: string) => number
  spentOf: (memberId: string) => number
  ledgerOf: (memberId: string) => LedgerEntry[]
  bookingsOf: (memberId: string) => Booking[]
  mentorBookingsOf: (memberId: string) => Booking[]
  offerById: (id: string) => Offer | undefined
  memberById: (id: string) => Member | undefined
  mentorRating: (memberId: string) => { avg: number; count: number }
  bookSlot: (offerId: string, slotKey: string, learnerId: string) => Result
  offerRating: (offerId: string) => { avg: number; count: number }
  cancelBooking: (bookingId: string, actorId: string) => Result
  completeBooking: (bookingId: string, actorId: string) => Result
  rateBooking: (bookingId: string, rating: number, actorId: string) => Result
  updateBookingNotes: (bookingId: string, actorId: string, notes: string) => Result
  createOffer: (data: Omit<Offer, 'id' | 'createdAt' | 'mentorId'>, actorId: string) => Result
  switchMember: (id: string) => void
  resetDemo: () => void
  readNotifications: (memberId: string) => void

  // auth (demo-grade OTP, localStorage-backed)
  sendOtp: (email: string) => Promise<Result>
  verifyOtp: (email: string, code: string) => Promise<Result>
  register: (email: string, name: string, college: string) => Promise<string>

  // social
  matchesFor: (memberId: string) => Match[]
  conversationFor: (memberId: string, otherId: string) => { match: Match; messages: ChatMessage[]; unread: number } | null
  conversationsFor: (memberId: string) => { match: Match; other: Member; last?: ChatMessage; unread: number }[]
  requestMatch: (fromId: string, toId: string, note?: string) => Result
  respondMatch: (matchId: string, actorId: string, accept: boolean) => Result
  cancelMatchRequest: (matchId: string, actorId: string) => Result
  sendChat: (matchId: string, senderId: string, text: string) => Result
  markChatRead: (matchId: string, readerId: string) => void
  visiblePosts: () => ActivityPost[]
  createPost: (memberId: string, text: string, tag?: string) => Result
  toggleLike: (postId: string, memberId: string) => Result
  moderatePost: (postId: string, hidden: boolean) => Result
  joinCircle: (circleId: string, memberId: string) => Result
  createCircle: (memberId: string, data: { name: string; description: string; category: string }) => Result
  joinGroup: (groupId: string, memberId: string) => Result
  createGroup: (memberId: string, data: { name: string; description: string; topic: string; nextMeetingISO: string }) => Result
  rsvpEvent: (eventId: string, memberId: string) => Result
  createEvent: (memberId: string, data: { title: string; description: string; type: CommunityEvent['type']; dateISO: string; location: string }) => Result
  isBookmarked: (memberId: string, itemType: string, itemId: string) => boolean
  toggleBookmark: (memberId: string, itemType: 'offer' | 'resource' | 'circle' | 'event' | 'group', itemId: string) => Result

  // learning
  goalsOf: (memberId: string) => LearningGoal[]
  addGoal: (memberId: string, data: { title: string; skill: string; targetHours: number; deadline?: string }) => Result
  logGoalHours: (goalId: string, memberId: string, hours: number) => Result
  removeGoal: (goalId: string, memberId: string) => Result
  roadmapsOf: (memberId: string) => Roadmap[]
  addRoadmap: (memberId: string, data: { title: string; skill: string; steps: string[]; aiGenerated?: boolean }) => Result
  toggleRoadmapStep: (roadmapId: string, stepIndex: number, memberId: string) => Result
  removeRoadmap: (roadmapId: string, memberId: string) => Result
  updateProfile: (memberId: string, patch: Partial<Pick<Member, 'bio' | 'skillsOffered' | 'skillsWanted' | 'interests' | 'year' | 'title'>>) => Result

  // AI
  aiHistory: (memberId: string) => { id: string; role: 'user' | 'model'; text: string; ts: number }[]
  appendAI: (memberId: string, msg: { role: 'user' | 'model'; text: string }) => void
  clearAI: (memberId: string) => void
}

const StoreCtx = createContext<Store | null>(null)

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'SET_STATE':
      return action.state
    case 'RESET':
      return buildSeedState()
    case 'SWITCH_MEMBER':
      return { ...state, currentMemberId: action.payload }
    case 'READ_NOTIFICATIONS':
      return {
        ...state,
        notifications: state.notifications.map((n) =>
          n.memberId === action.payload ? { ...n, read: true } : n,
        ),
      }
  }
}

export function SkillSwapProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined as unknown as AppState, loadState)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      /* storage unavailable — app still works in-memory */
    }
  }, [state])

  const api = useMemo<Store>(() => {
    const ledgerOf = (memberId: string) => state.ledger.filter((t) => t.memberId === memberId)
    const run = (fn: (s: AppState) => EngineResult): Result => {
      const res = fn(state)
      if (!res.ok) return res
      dispatch({ type: 'SET_STATE', state: res.state })
      return { ok: true }
    }
    const set = (fn: (s: AppState) => AppState) => dispatch({ type: 'SET_STATE', state: fn(state) })

    const matchesFor = (memberId: string) =>
      state.matches.filter((m) => m.fromId === memberId || m.toId === memberId)

    const conversationFor = (memberId: string, otherId: string) => {
      const match = state.matches.find(
        (m) =>
          m.status === 'accepted' &&
          ((m.fromId === memberId && m.toId === otherId) || (m.fromId === otherId && m.toId === memberId)),
      )
      if (!match) return null
      const messages = state.messages.filter((x) => x.matchId === match.id)
      const unread = messages.filter((x) => x.senderId !== memberId && !x.read).length
      return { match, messages, unread }
    }

    const conversationsFor = (memberId: string) => {
      return matchesFor(memberId)
        .filter((m) => m.status === 'accepted')
        .map((m) => {
          const otherId = m.fromId === memberId ? m.toId : m.fromId
          const msgs = state.messages.filter((x) => x.matchId === m.id)
          return {
            match: m,
            other: state.members.find((x) => x.id === otherId)!,
            last: msgs[msgs.length - 1],
            unread: msgs.filter((x) => x.senderId !== memberId && !x.read).length,
          }
        })
        .sort((a, b) => (b.last ? +new Date(b.last.createdAt) : 0) - (a.last ? +new Date(a.last.createdAt) : 0))
    }

    return {
      state,
      balanceOf: (id) => E.computeBalance(state, id),
      earnedOf: (id) => ledgerOf(id).filter((t) => t.type === 'Mentor Earnings').reduce((s, t) => s + t.amount, 0),
      spentOf: (id) => Math.abs(ledgerOf(id).filter((t) => t.amount < 0).reduce((s, t) => s + t.amount, 0)),
      ledgerOf,
      bookingsOf: (memberId) =>
        state.bookings.filter((b) => b.learnerId === memberId).sort((a, b) => +new Date(b.startISO) - +new Date(a.startISO)),
      mentorBookingsOf: (memberId) =>
        state.bookings.filter((b) => b.mentorId === memberId).sort((a, b) => +new Date(a.startISO) - +new Date(b.startISO)),
      offerById: (id) => state.offers.find((o) => o.id === id),
      memberById: (id) => state.members.find((m) => m.id === id),
      mentorRating: (memberId) => {
        const rated = state.bookings.filter(
          (b) => b.mentorId === memberId && b.status === 'Completed' && b.rating !== undefined,
        )
        if (!rated.length) return { avg: 0, count: 0 }
        return { avg: rated.reduce((s, b) => s + (b.rating ?? 0), 0) / rated.length, count: rated.length }
      },
      bookSlot: (offerId, slotKey, learnerId) => {
        const res = E.bookSession(state, offerId, slotKey, learnerId)
        if (!res.ok) return res
        dispatch({ type: 'SET_STATE', state: res.state })
        return { ok: true, bookingId: res.bookingId }
      },
      offerRating: (offerId) => {
        const rated = state.bookings.filter((b) => b.offerId === offerId && b.status === 'Completed' && b.rating !== undefined)
        if (!rated.length) return { avg: 0, count: 0 }
        return { avg: rated.reduce((s, b) => s + (b.rating ?? 0), 0) / rated.length, count: rated.length }
      },
      cancelBooking: (bookingId, actorId) => run((s) => E.cancelSession(s, bookingId, actorId)),
      completeBooking: (bookingId, actorId) => run((s) => E.completeSession(s, bookingId, actorId)),
      rateBooking: (bookingId, rating, actorId) => run((s) => E.rateSession(s, bookingId, rating, actorId)),
      updateBookingNotes: (bookingId, actorId, notes) => run((s) => E.updateBookingNotes(s, bookingId, actorId, notes)),
      createOffer: (data, actorId) => run((s) => E.createOfferState(s, data, actorId)),
      switchMember: (id) => dispatch({ type: 'SWITCH_MEMBER', payload: id }),
      resetDemo: () => dispatch({ type: 'RESET' }),
      readNotifications: (memberId) => dispatch({ type: 'READ_NOTIFICATIONS', payload: memberId }),

      sendOtp: async (email) => {
        const code = String(Math.floor(100000 + Math.random() * 900000))
        try { localStorage.setItem(`ss_otp:${email.toLowerCase()}`, JSON.stringify({ code, ts: Date.now() })) } catch { /* noop */ }
        console.info(`[SkillSwap demo OTP] ${email} → ${code}`)
        return { ok: true }
      },
      verifyOtp: async (email, code) => {
        try {
          const raw = localStorage.getItem(`ss_otp:${email.toLowerCase()}`)
          if (!raw) return { ok: false, error: 'No OTP found for this email. Request a new one.' }
          const { code: expected, ts } = JSON.parse(raw)
          if (Date.now() - ts > 10 * 60 * 1000) return { ok: false, error: 'OTP expired. Request a new one.' }
          if (code !== expected) return { ok: false, error: 'Incorrect OTP. Try again.' }
          localStorage.removeItem(`ss_otp:${email.toLowerCase()}`)
          return { ok: true }
        } catch {
          return { ok: false, error: 'OTP verification failed.' }
        }
      },
      register: async (email, name, college) => {
        const id = `m-${Date.now().toString(36)}`
        const member: Member = {
          id, name: name.trim(), email: email.toLowerCase(), college: college.trim(),
          color: '#D6B56D', title: 'New Member', bio: '', skillsOffered: [], skillsWanted: [],
          interests: [], year: '1st year', createdAt: new Date().toISOString(),
        }
        const ledgerEntry: LedgerEntry = {
          id: `tx-${Date.now().toString(36)}`, memberId: id, type: 'Initial Credits',
          amount: 10, bookingId: undefined, note: 'Welcome credits', createdAt: new Date().toISOString(),
        }
        set((s) => ({ ...s, members: [...s.members, member], ledger: [...s.ledger, ledgerEntry], currentMemberId: id }))
        return id
      },

      matchesFor,
      conversationFor,
      conversationsFor,
      requestMatch: (f, t, n) => run((s) => E.requestMatch(s, f, t, n)),
      respondMatch: (id, a, ok) => run((s) => E.respondMatch(s, id, a, ok)),
      cancelMatchRequest: (id, a) => run((s) => E.cancelMatchRequest(s, id, a)),
      sendChat: (m, s2, t) => run((s) => E.sendChatMessage(s, m, s2, t)),
      markChatRead: (m, r) => set((s) => E.markChatRead(s, m, r)),
      visiblePosts: () => state.posts.filter((p) => !p.hidden).sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)),
      createPost: (mid, t, tag) => run((s) => E.createPost(s, mid, t, tag)),
      toggleLike: (pid, mid) => run((s) => E.toggleLikePost(s, pid, mid)),
      moderatePost: (pid, h) => run((s) => E.moderatePost(s, pid, h)),
      joinCircle: (cid, mid) => run((s) => E.joinCircle(s, cid, mid)),
      createCircle: (mid, d) => run((s) => E.createCircle(s, mid, d)),
      joinGroup: (gid, mid) => run((s) => E.joinGroup(s, gid, mid)),
      createGroup: (mid, d) => run((s) => E.createGroup(s, mid, d)),
      rsvpEvent: (eid, mid) => run((s) => E.rsvpEvent(s, eid, mid)),
      createEvent: (mid, d) => run((s) => E.createEvent(s, mid, d)),
      isBookmarked: (mid, t, i) => state.bookmarks.some((b) => b.memberId === mid && b.itemType === t && b.itemId === i),
      toggleBookmark: (mid, t, i) => run((s) => E.toggleBookmark(s, mid, t, i)),

      goalsOf: (mid) => state.goals.filter((g) => g.memberId === mid),
      addGoal: (mid, d) => run((s) => E.addGoal(s, mid, d)),
      logGoalHours: (gid, mid, h) => run((s) => E.logGoalHours(s, gid, mid, h)),
      removeGoal: (gid, mid) => run((s) => E.removeGoal(s, gid, mid)),
      roadmapsOf: (mid) => state.roadmaps.filter((r) => r.memberId === mid),
      addRoadmap: (mid, d) => run((s) => E.addRoadmap(s, mid, d)),
      toggleRoadmapStep: (rid, i, mid) => run((s) => E.toggleRoadmapStep(s, rid, i, mid)),
      removeRoadmap: (rid, mid) => run((s) => E.removeRoadmap(s, rid, mid)),
      updateProfile: (mid, p) => run((s) => E.updateProfile(s, mid, p)),

      aiHistory: (mid) => state.aiChats[mid] ?? [],
      appendAI: (mid, msg) => set((s) => E.appendAIMessage(s, mid, msg)),
      clearAI: (mid) => set((s) => E.clearAIChat(s, mid)),
    }
  }, [state])

  return <StoreCtx.Provider value={api}>{children}</StoreCtx.Provider>
}

export function useSkillSwap(): Store {
  const ctx = useContext(StoreCtx)
  if (!ctx) throw new Error('useSkillSwap must be used inside SkillSwapProvider')
  return ctx
}
