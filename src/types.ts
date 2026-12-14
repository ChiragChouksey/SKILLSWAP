export type Category =
  | 'Programming'
  | 'Design'
  | 'Data & AI'
  | 'Business'
  | 'Languages'
  | 'Creative Arts'

export type Level = 'Beginner' | 'Intermediate' | 'Advanced'

export type TxType = 'Initial Credits' | 'Booking Deduction' | 'Cancellation Refund' | 'Mentor Earnings'

export interface LedgerEntry {
  id: string
  memberId: string
  type: TxType
  amount: number // signed: + credit in, - credit out
  bookingId?: string
  note?: string
  createdAt: string // ISO
}

export interface Member {
  id: string
  name: string
  college: string
  title: string
  color: string // avatar gradient seed
  createdAt: string
}

export interface SlotTemplate {
  dayOffset: number // 0-6 days from today
  hour: number
  minute: number
}

export interface Offer {
  id: string
  mentorId: string
  title: string
  category: Category
  level: Level
  durationMin: number
  credits: number // 1-5
  description: string
  slots: SlotTemplate[]
  createdAt: string
}

export type BookingStatus = 'Booked' | 'Completed' | 'Cancelled'

export interface Booking {
  id: string
  offerId: string
  learnerId: string
  mentorId: string
  slotKey: string
  startISO: string
  endISO: string
  credits: number
  status: BookingStatus
  rating?: number // 1-5, learner -> mentor
  createdAt: string
  cancelledAt?: string
  completedAt?: string
}

export interface AppNotification {
  id: string
  memberId: string
  text: string
  createdAt: string
  read: boolean
}

export interface AppState {
  members: Member[]
  ledger: LedgerEntry[]
  offers: Offer[]
  bookings: Booking[]
  notifications: AppNotification[]
  currentMemberId: string
  seededAt: string
}

export interface SlotInstance {
  key: string
  offerId: string
  start: Date
  end: Date
  booked: boolean
  bookingId?: string
}
