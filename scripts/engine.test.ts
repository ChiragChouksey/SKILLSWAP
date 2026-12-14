import { buildSeedState } from '../src/data/seed'
import * as E from '../src/lib/engine'
import { slotStartDate, slotKeyFor, offerSlots } from '../src/lib/utils'
import type { AppState, Offer } from '../src/types'

let pass = 0, failCount = 0
const check = (name: string, cond: boolean, extra = '') => {
  if (cond) { pass++; console.log(`  ✓ ${name}`) }
  else { failCount++; console.log(`  ✗ FAIL: ${name} ${extra}`) }
}
const bal = (s: AppState, id: string) => E.computeBalance(s, id)

let state = buildSeedState()
console.log('== Seed checks ==')
check('all members start with 10 credits', state.members.every(m => bal(state, m.id) === 10))

// helper: book first available future slot for offer/learner; returns new state or null
function bookFirst(s: AppState, offerId: string, learnerId: string): { state: AppState; bookingId?: string; error?: string } {
  const offer = s.offers.find(o => o.id === offerId)!
  const inst = offerSlots(offer, s.bookings).filter(x => !x.booked && x.start.getTime() > Date.now())
  for (const slot of inst) {
    const r = E.bookSession(s, offerId, slot.key, learnerId)
    if (r.ok) {
      const nb = r.state.bookings[r.state.bookings.length - 1]
      return { state: r.state, bookingId: nb.id }
    }
    if (slot === inst[inst.length - 1]) return { state: s, error: r.ok ? undefined : r.error }
  }
  return { state: s, error: 'no slots' }
}

console.log('== Booking basics ==')
const gitOffer: Offer = state.offers.find(o => o.id === 'o-git')!
const gitSlots = offerSlots(gitOffer, state.bookings).filter(s => !s.booked && s.start.getTime() > Date.now())
check('o-git has future slots', gitSlots.length > 0)
const gitKey = gitSlots[0].key
const priyaBefore = bal(state, 'm-priya')
let r = E.bookSession(state, 'o-git', gitKey, 'm-priya')
check('book o-git (1cr) succeeds', r.ok)
if (r.ok) {
  state = r.state
  check('balance 10 -> 9', bal(state, 'm-priya') === priyaBefore - 1)
  const nb = state.bookings[state.bookings.length - 1]
  check('unique booking id', /^SS-/.test(nb.id) && new Set(state.bookings.map(b=>b.id)).size === state.bookings.length)
  check('ledger deduction entry', state.ledger.some(t => t.bookingId === nb.id && t.type === 'Booking Deduction' && t.amount === -1))
}
r = E.bookSession(state, 'o-git', gitKey, 'm-rahul')
check('occupied slot rejected', !r.ok)
r = E.bookSession(state, 'o-python', slotKeyFor('o-python', slotStartDate(state.offers.find(o=>o.id==='o-python')!.slots[0])), 'm-chirag')
check('own offer rejected', !r.ok)
const pyOffer = state.offers.find(o => o.id === 'o-python')!
const pastT = pyOffer.slots.map(t => ({ t, d: slotStartDate(t) })).find(x => x.d.getTime() <= Date.now())
if (pastT) {
  const rr = E.bookSession(state, 'o-python', slotKeyFor('o-python', pastT.d), 'm-rahul')
  check('past slot rejected', !rr.ok, rr.ok ? '' : rr.error)
}
// insufficient credits: drain aman to <1? aman has 10; book 5cr ml? aman is mentor of ml. Use neha booking ml(5) x2 -> 10-5-5=0 then third fails
let sIns = state
for (let i = 0; i < 2; i++) {
  const o = sIns.offers.find(x => x.id === 'o-ml')!
  const inst = offerSlots(o, sIns.bookings).filter(x => !x.booked && x.start.getTime() > Date.now())
  // pick slots far apart to avoid overlap: use different indices
  const slot = inst[i * 3]
  const rr = E.bookSession(sIns, 'o-ml', slot.key, 'm-neha')
  if (rr.ok) sIns = rr.state
}
check('neha balance now 0', bal(sIns, 'm-neha') === 0, `got ${bal(sIns,'m-neha')}`)
{
  const o = sIns.offers.find(x => x.id === 'o-react')!
  const inst = offerSlots(o, sIns.bookings).filter(x => !x.booked && x.start.getTime() > Date.now())
  const rr = E.bookSession(sIns, 'o-react', inst[0].key, 'm-neha') // 5cr, balance 0
  check('insufficient credits rejected', !rr.ok, rr.ok ? '' : rr.error)
}

console.log('== Active booking limit (3 max) ==')
// aman: book 3 sessions
let s2 = state
const amanBooks: string[] = []
for (const offerId of ['o-sql', 'o-git' /*aman mentors these - skip*/, 'o-marketing', 'o-excel']) {
  // skip own offers: aman mentors o-ml,o-sql,o-git. use others' offers
}
// aman books: o-python(chirag,3), o-figma(priya,4)? balance 10 -> 3+4=7 ok, +o-spanish(neha,2)=9 ok, 4th fails
for (const offerId of ['o-python', 'o-figma', 'o-spanish', 'o-marketing']) {
  const res = bookFirst(s2, offerId, 'm-aman')
  if (res.bookingId) { s2 = res.state; amanBooks.push(offerId) }
}
check('aman has 3 active bookings', amanBooks.length === 3, amanBooks.join(','))
{
  const res = bookFirst(s2, 'o-excel', 'm-aman')
  check('4th active booking rejected', !res.bookingId, res.error ?? '')
}

console.log('== Overlap ==')
// find two offers sharing a slot time; book one as neha then try overlapping on other
const nehaReact = (() => {
  const o = s2.offers.find(x => x.id === 'o-react')!
  const inst = offerSlots(o, s2.bookings).filter(x => !x.booked && x.start.getTime() > Date.now())
  return inst[0]
})()
// book neha on o-react day? then try o-figma slot at same datetime
{
  const b1 = E.bookSession(s2, 'o-react', nehaReact.key, 'm-neha')
  if (b1.ok) {
    s2 = b1.state
    const fig = s2.offers.find(x => x.id === 'o-figma')!
    const figInst = offerSlots(fig, s2.bookings).filter(x => !x.booked && x.start.getTime() > Date.now())
    const overlap = figInst.find(sl => sl.start.getTime() < nehaReact.end.getTime() && sl.end.getTime() > nehaReact.start.getTime())
    if (overlap) {
      const b2 = E.bookSession(s2, 'o-figma', overlap.key, 'm-neha')
      check('overlapping booking rejected', !b2.ok, b2.ok ? '' : b2.error)
    } else check('overlap slot exists', false)
  } else check('setup: neha react booking', false, b1.ok ? '' : b1.error)
}

console.log('== Cancel / refund ==')
const gitBooking = s2.bookings.find(b => b.learnerId === 'm-priya' && b.offerId === 'o-git' && b.status === 'Booked')!
const priyaBefore2 = bal(s2, 'm-priya')
let rc = E.cancelSession(s2, gitBooking.id, 'm-priya')
check('cancel succeeds', rc.ok)
if (rc.ok) {
  s2 = rc.state
  const hours = (new Date(gitBooking.startISO).getTime() - Date.now()) / 3600000
  const expected = hours >= 2 ? 1 : Math.floor(1 * 0.5)
  check(`refund ${expected} cr`, bal(s2, 'm-priya') === priyaBefore2 + expected, `got ${bal(s2,'m-priya')} want ${priyaBefore2+expected}`)
  check('cancelled status', s2.bookings.find(b => b.id === gitBooking.id)!.status === 'Cancelled')
  check('refund ledger entry', s2.ledger.some(t => t.bookingId === gitBooking.id && t.type === 'Cancellation Refund'))
  const rc2 = E.cancelSession(s2, gitBooking.id, 'm-priya')
  check('duplicate cancel rejected', !rc2.ok)
  // slot freed: same slotKey bookable by someone else
  const refi = bookFirst(s2, 'o-git', 'm-rahul')
  check('freed slot re-bookable', !!refi.bookingId, refi.error ?? '')
  if (refi.bookingId) s2 = refi.state
}

console.log('== Complete / earnings / rating ==')
// take any Booked booking, move its start to past, complete as mentor
const target = s2.bookings.find(b => b.status === 'Booked')!
const pastStart = new Date(Date.now() - 3600000)
const cb = { ...target, startISO: pastStart.toISOString(), endISO: new Date(pastStart.getTime() + 3600000).toISOString() }
const s3: AppState = { ...s2, bookings: s2.bookings.map(b => b.id === cb.id ? cb : b) }
const mentorBefore = bal(s3, cb.mentorId)
let rdone = E.completeSession(s3, cb.id, cb.mentorId)
check('complete succeeds for mentor after start', rdone.ok, rdone.ok ? '' : rdone.error)
if (rdone.ok) {
  const s4 = rdone.state
  check('mentor earned credits', bal(s4, cb.mentorId) === mentorBefore + cb.credits)
  check('earnings ledger entry', s4.ledger.some(t => t.bookingId === cb.id && t.type === 'Mentor Earnings' && t.amount === cb.credits))
  check('duplicate completion rejected', !E.completeSession(s4, cb.id, cb.mentorId).ok)
  check('completed cannot cancel', !E.cancelSession(s4, cb.id, cb.learnerId).ok)
  check('rate succeeds', E.rateSession(s4, cb.id, 5, cb.learnerId).ok)
  const s5 = E.rateSession(s4, cb.id, 5, cb.learnerId)
  if (s5.ok) {
    check('duplicate rating rejected', !E.rateSession(s5.state, cb.id, 4, cb.learnerId).ok)
    check('rating stored', s5.state.bookings.find(b => b.id === cb.id)!.rating === 5)
  }
  check('non-learner rate rejected', !E.rateSession(s4, cb.id, 3, cb.mentorId).ok)
}
const upcomingB = s2.bookings.find(b => b.status === 'Booked' && new Date(b.startISO).getTime() > Date.now())!
check('complete before start rejected', !E.completeSession(s2, upcomingB.id, upcomingB.mentorId).ok)
check('non-mentor complete rejected', !E.completeSession(s2, upcomingB.id, upcomingB.learnerId).ok)
// cancelled cannot complete
const cancelledB = s2.bookings.find(b => b.status === 'Cancelled')!
check('cancelled cannot complete', !E.completeSession(s2, cancelledB.id, cancelledB.mentorId).ok)

console.log('== Create offer ==')
const baseOffer = { title: 'Test Skill', category: 'Programming' as const, level: 'Beginner' as const, description: 'desc', durationMin: 60, credits: 2, slots: [{ dayOffset: 1, hour: 10, minute: 0 }] }
check('offer w/o slots rejected', !E.createOfferState(state, { ...baseOffer, slots: [] }, 'm-neha').ok)
check('offer credits 9 rejected', !E.createOfferState(state, { ...baseOffer, credits: 9 }, 'm-neha').ok)
check('offer empty title rejected', !E.createOfferState(state, { ...baseOffer, title: ' ' }, 'm-neha').ok)
const ro = E.createOfferState(state, baseOffer, 'm-neha')
check('valid offer created', ro.ok)
if (ro.ok) {
  check('mentorId set to creator', ro.state.offers.at(-1)!.mentorId === 'm-neha')
  const no = ro.state.offers.at(-1)!
  const inst = offerSlots(no, ro.state.bookings).filter(s => !s.booked && s.start.getTime() > Date.now())
  check('cannot book own offer', !E.bookSession(ro.state, no.id, inst[0].key, 'm-neha').ok)
  check('others can book it', E.bookSession(ro.state, no.id, inst[0].key, 'm-rahul').ok)
}

console.log(`\n${pass} passed, ${failCount} failed`)
process.exit(failCount ? 1 : 0)
