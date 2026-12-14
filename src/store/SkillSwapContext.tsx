import { createContext, useContext, useEffect, useMemo, useReducer, type ReactNode } from 'react'
import type { AppState, Booking, LedgerEntry, Member, Offer } from '../types'
import { loadState, buildSeedState, STORAGE_KEY } from '../data/seed'
import {
  bookSession, cancelSession, completeSession, computeBalance,
  createOfferState, rateSession, type EngineResult,
} from '../lib/engine'

/* ---------------------------------- types --------------------------------- */

type Action =
  | { type: 'SET_STATE'; state: AppState }
  | { type: 'SWITCH_MEMBER'; payload: string }
  | { type: 'RESET' }
  | { type: 'READ_NOTIFICATIONS'; payload: string }

type Result = { ok: true } | { ok: false; error: string }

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
  cancelBooking: (bookingId: string, actorId: string) => Result
  completeBooking: (bookingId: string, actorId: string) => Result
  rateBooking: (bookingId: string, rating: number, actorId: string) => Result
  createOffer: (data: Omit<Offer, 'id' | 'createdAt' | 'mentorId'>, actorId: string) => Result
  switchMember: (id: string) => void
  resetDemo: () => void
  readNotifications: (memberId: string) => void
}

const StoreCtx = createContext<Store | null>(null)

/* -------------------------------- reducer --------------------------------- */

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

/* --------------------------------- provider -------------------------------- */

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

    return {
      state,
      balanceOf: (id) => computeBalance(state, id),
      earnedOf: (id) =>
        ledgerOf(id)
          .filter((t) => t.type === 'Mentor Earnings')
          .reduce((s, t) => s + t.amount, 0),
      spentOf: (id) =>
        Math.abs(ledgerOf(id).filter((t) => t.amount < 0).reduce((s, t) => s + t.amount, 0)),
      ledgerOf,
      bookingsOf: (memberId) =>
        state.bookings
          .filter((b) => b.learnerId === memberId)
          .sort((a, b) => +new Date(b.startISO) - +new Date(a.startISO)),
      mentorBookingsOf: (memberId) =>
        state.bookings
          .filter((b) => b.mentorId === memberId)
          .sort((a, b) => +new Date(a.startISO) - +new Date(b.startISO)),
      offerById: (id) => state.offers.find((o) => o.id === id),
      memberById: (id) => state.members.find((m) => m.id === id),
      mentorRating: (memberId) => {
        const rated = state.bookings.filter(
          (b) => b.mentorId === memberId && b.status === 'Completed' && b.rating !== undefined,
        )
        if (!rated.length) return { avg: 0, count: 0 }
        return { avg: rated.reduce((s, b) => s + (b.rating ?? 0), 0) / rated.length, count: rated.length }
      },
      bookSlot: (offerId, slotKey, learnerId) => run((s) => bookSession(s, offerId, slotKey, learnerId)),
      cancelBooking: (bookingId, actorId) => run((s) => cancelSession(s, bookingId, actorId)),
      completeBooking: (bookingId, actorId) => run((s) => completeSession(s, bookingId, actorId)),
      rateBooking: (bookingId, rating, actorId) => run((s) => rateSession(s, bookingId, rating, actorId)),
      createOffer: (data, actorId) => run((s) => createOfferState(s, data, actorId)),
      switchMember: (id) => dispatch({ type: 'SWITCH_MEMBER', payload: id }),
      resetDemo: () => dispatch({ type: 'RESET' }),
      readNotifications: (memberId) => dispatch({ type: 'READ_NOTIFICATIONS', payload: memberId }),
    }
  }, [state])

  return <StoreCtx.Provider value={api}>{children}</StoreCtx.Provider>
}

export function useSkillSwap(): Store {
  const ctx = useContext(StoreCtx)
  if (!ctx) throw new Error('useSkillSwap must be used inside SkillSwapProvider')
  return ctx
}
