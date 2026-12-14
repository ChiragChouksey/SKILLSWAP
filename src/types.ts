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
  amount: number
  bookingId?: string
  note?: string
  createdAt: string
}

export interface Member {
  id: string
  name: string
  college: string
  email?: string
  title: string
  color: string
  bio?: string
  skillsOffered?: string[]
  skillsWanted?: string[]
  interests?: string[]
  year?: string
  createdAt: string
}

export interface SlotTemplate {
  dayOffset: number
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
  credits: number
  description: string
  mode?: 'online' | 'offline'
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
  rating?: number
  learnerRating?: number
  notes?: string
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

/* ------------------------- community / social layer ------------------------ */

export type MatchStatus = 'pending' | 'accepted' | 'rejected'

export interface Match {
  id: string
  fromId: string
  toId: string
  note?: string
  status: MatchStatus
  createdAt: string
}

export interface ChatMessage {
  id: string
  matchId: string
  senderId: string
  text: string
  createdAt: string
  read: boolean
}

export interface ActivityPost {
  id: string
  memberId: string
  text: string
  tag?: string // e.g. 'session','resource','win','question'
  createdAt: string
  likes: string[] // member ids
  hidden?: boolean // moderation
}

export interface Circle {
  id: string
  name: string
  description: string
  category: string
  memberIds: string[]
  createdBy: string
  createdAt: string
}

export interface StudyGroup {
  id: string
  name: string
  description: string
  topic: string
  memberIds: string[]
  nextMeetingISO: string
  createdBy: string
  createdAt: string
}

export type ResourceType = 'PDF' | 'Video' | 'Notes' | 'Link'

export interface Resource {
  id: string
  title: string
  type: ResourceType
  category: Category | 'General'
  description: string
  uploaderId: string
  url?: string
  createdAt: string
}

export interface CommunityEvent {
  id: string
  title: string
  description: string
  type: 'Workshop' | 'Webinar' | 'Meetup' | 'Contest'
  dateISO: string
  location: string
  organizerId: string
  attendeeIds: string[]
  createdAt: string
}

export interface Bookmark {
  id: string
  memberId: string
  itemType: 'offer' | 'resource' | 'circle' | 'event' | 'group'
  itemId: string
  createdAt: string
}

/* ------------------------------ learning layer ----------------------------- */

export interface LearningGoal {
  id: string
  memberId: string
  title: string
  skill: string
  targetHours: number
  doneHours: number
  deadline?: string
  createdAt: string
}

export interface Roadmap {
  id: string
  memberId: string
  title: string
  skill: string
  steps: { title: string; done: boolean }[]
  aiGenerated?: boolean
  createdAt: string
}

export interface AIMessage {
  id: string
  role: 'user' | 'model'
  text: string
  ts: number
}

/* --------------------------------- state ----------------------------------- */

export interface AppState {
  members: Member[]
  ledger: LedgerEntry[]
  offers: Offer[]
  bookings: Booking[]
  notifications: AppNotification[]
  matches: Match[]
  messages: ChatMessage[]
  posts: ActivityPost[]
  circles: Circle[]
  groups: StudyGroup[]
  resources: Resource[]
  events: CommunityEvent[]
  bookmarks: Bookmark[]
  goals: LearningGoal[]
  roadmaps: Roadmap[]
  aiChats: Record<string, AIMessage[]> // memberId -> history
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
