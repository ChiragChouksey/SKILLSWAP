import type { Booking, Offer, SlotInstance, SlotTemplate } from '../types'

export const cn = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ')

export const uid = (prefix: string) =>
  `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`

export const bookingCode = () =>
  `SS-${Math.random().toString(36).slice(2, 6).toUpperCase()}${Math.random()
    .toString(36)
    .slice(2, 5)
    .toUpperCase()}`

export const dateKey = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

export const timeKey = (h: number, m: number) =>
  `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`

export function slotStartDate(t: SlotTemplate, base = new Date()): Date {
  const d = new Date(base)
  d.setDate(d.getDate() + t.dayOffset)
  d.setHours(t.hour, t.minute, 0, 0)
  return d
}

export function slotKeyFor(offerId: string, start: Date): string {
  return `${offerId}|${dateKey(start)}|${timeKey(start.getHours(), start.getMinutes())}`
}

/** Materialise an offer's bookable slot instances for the next 7 days. */
export function offerSlots(offer: Offer, bookings: Booking[], now = new Date()): SlotInstance[] {
  const active = new Map(
    bookings
      .filter((b) => b.offerId === offer.id && b.status !== 'Cancelled')
      .map((b) => [b.slotKey, b.id]),
  )
  return offer.slots.map((t) => {
    const start = slotStartDate(t, now)
    const key = slotKeyFor(offer.id, start)
    const bookingId = active.get(key)
    return {
      key,
      offerId: offer.id,
      start,
      end: new Date(start.getTime() + offer.durationMin * 60000),
      booked: !!bookingId,
      bookingId,
    }
  })
}

export function openSlotCount(offer: Offer, bookings: Booking[], now = new Date()): number {
  const nowT = now.getTime()
  return offerSlots(offer, bookings, now).filter((s) => !s.booked && s.start.getTime() > nowT).length
}

export function isFullyBooked(offer: Offer, bookings: Booking[], now = new Date()): boolean {
  return openSlotCount(offer, bookings, now) === 0
}

export function overlaps(aStart: number, aEnd: number, bStart: number, bEnd: number) {
  return aStart < bEnd && aEnd > bStart
}

export function fmtDate(d: Date | string) {
  const date = typeof d === 'string' ? new Date(d) : d
  return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
}

export function fmtTime(d: Date | string) {
  const date = typeof d === 'string' ? new Date(d) : d
  return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
}

export function fmtDateTime(d: Date | string) {
  return `${fmtDate(d)} · ${fmtTime(d)}`
}

export function timeAgo(iso: string) {
  const s = Math.floor((Date.now() - new Date(iso).getTime()) / 1000)
  if (s < 60) return 'just now'
  if (s < 3600) return `${Math.floor(s / 60)}m ago`
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`
  return `${Math.floor(s / 86400)}d ago`
}

export const CATEGORIES: Offer['category'][] = [
  'Programming',
  'Design',
  'Data & AI',
  'Business',
  'Languages',
  'Creative Arts',
]
export const LEVELS: Offer['level'][] = ['Beginner', 'Intermediate', 'Advanced']
