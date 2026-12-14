import { Link } from 'react-router-dom'
import { ArrowRight, CalendarCheck, Coins, GraduationCap, Sparkles, Store, Wallet } from 'lucide-react'
import { useSkillSwap } from '../../store/SkillSwapContext'
import { SkillCard } from '../../components/SkillCard'
import { Avatar, StatusBadge } from '../../components/ui'
import { fmtDateTime, timeAgo } from '../../lib/utils'
import type { Offer } from '../../types'
import { useState } from 'react'
import { BookingModal } from '../../components/BookingModal'

export default function Overview() {
  const { state, memberById, balanceOf, earnedOf, spentOf, ledgerOf, bookingsOf, mentorBookingsOf } = useSkillSwap()
  const member = memberById(state.currentMemberId)!
  const [bookOffer, setBookOffer] = useState<Offer | null>(null)

  const upcoming = bookingsOf(state.currentMemberId)
    .filter((b) => b.status === 'Booked' && new Date(b.endISO).getTime() > Date.now())
    .slice(0, 4)
  const recentTx = ledgerOf(state.currentMemberId).slice(-6).reverse()
  const highlights = state.offers.slice(0, 3)
  const activeAsMentor = mentorBookingsOf(state.currentMemberId).filter((b) => b.status === 'Booked').length

  return (
    <div className="space-y-8">
      {/* Greeting */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-widest text-gold/70">Welcome back</p>
          <h1 className="mt-1 font-display text-3xl font-semibold text-cream sm:text-4xl">{member.name}</h1>
          <p className="mt-1 text-sm text-mist">{member.title} · {member.college}</p>
        </div>
        <div className="flex gap-3">
          <Link to="/app/marketplace" className="btn-gold !px-4 !py-2 text-xs"><Store size={14} /> Explore Skills</Link>
          <Link to="/app/mentor" className="btn-ghost !px-4 !py-2 text-xs"><GraduationCap size={14} /> Mentor Desk</Link>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard icon={Wallet} label="Credit Balance" value={`${balanceOf(member.id)}`} accent />
        <StatCard icon={Sparkles} label="Credits Earned" value={`+${earnedOf(member.id)}`} />
        <StatCard icon={Coins} label="Credits Spent" value={`−${spentOf(member.id)}`} />
        <StatCard icon={CalendarCheck} label="Upcoming Sessions" value={`${upcoming.length}`} />
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Upcoming sessions */}
        <section className="card p-5 lg:col-span-3">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-cream">Upcoming Sessions</h2>
            <Link to="/app/sessions" className="text-xs text-gold-light hover:underline">View all</Link>
          </div>
          {upcoming.length === 0 ? (
            <EmptyState text="No upcoming sessions. Book a skill to get started." action={<Link to="/app/marketplace" className="btn-gold mt-3 !px-4 !py-2 text-xs">Browse marketplace</Link>} />
          ) : (
            <ul className="space-y-3">
              {upcoming.map((b) => {
                const offer = state.offers.find((o) => o.id === b.offerId)
                const other = memberById(b.learnerId === member.id ? b.mentorId : b.learnerId)
                return (
                  <li key={b.id} className="flex items-center gap-3 rounded-xl border border-white/[0.05] bg-white/[0.02] p-3">
                    <Avatar member={other} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-cream">{offer?.title}</p>
                      <p className="text-xs text-mist">with {other?.name} · {fmtDateTime(b.startISO)}</p>
                    </div>
                    <StatusBadge status={b.status} />
                  </li>
                )
              })}
            </ul>
          )}
          {activeAsMentor > 0 && (
            <p className="mt-4 rounded-lg border border-gold/20 bg-gold/[0.05] px-3 py-2 text-xs text-gold-light">
              You have {activeAsMentor} session{activeAsMentor > 1 ? 's' : ''} to host as a mentor.
            </p>
          )}
        </section>

        {/* Recent activity */}
        <section className="card p-5 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-cream">Recent Activity</h2>
            <Link to="/app/wallet" className="text-xs text-gold-light hover:underline">Wallet</Link>
          </div>
          {recentTx.length === 0 ? (
            <EmptyState text="No transactions yet." />
          ) : (
            <ul className="space-y-3">
              {recentTx.map((t) => (
                <li key={t.id} className="flex items-center justify-between gap-3 text-sm">
                  <div className="min-w-0">
                    <p className="truncate text-cream/90">{t.note ?? t.type}</p>
                    <p className="text-[11px] text-mist/70">{t.type} · {timeAgo(t.createdAt)}</p>
                  </div>
                  <span className={`shrink-0 font-semibold ${t.amount >= 0 ? 'text-emerald-300' : 'text-red-300'}`}>
                    {t.amount >= 0 ? '+' : ''}{t.amount}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Marketplace highlights */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold text-cream">Marketplace Highlights</h2>
          <Link to="/app/marketplace" className="flex items-center gap-1 text-xs text-gold-light hover:underline">
            Explore all <ArrowRight size={12} />
          </Link>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {highlights.map((o) => (
            <SkillCard key={o.id} offer={o} onBook={setBookOffer} compact />
          ))}
        </div>
      </section>

      <BookingModal offer={bookOffer} onClose={() => setBookOffer(null)} />
    </div>
  )
}

function StatCard({ icon: Icon, label, value, accent }: { icon: typeof Wallet; label: string; value: string; accent?: boolean }) {
  return (
    <div className="card p-5">
      <div className="flex items-center justify-between">
        <Icon size={18} className={accent ? 'text-gold' : 'text-mist'} />
        {accent && <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-gold" />}
      </div>
      <p className={`mt-3 font-display text-3xl font-semibold ${accent ? 'text-gold-gradient' : 'text-cream'}`}>{value}</p>
      <p className="mt-1 text-xs text-mist">{label}</p>
    </div>
  )
}

export function EmptyState({ text, action }: { text: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center py-8 text-center">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/[0.04] text-mist">
        <Sparkles size={20} />
      </div>
      <p className="text-sm text-mist">{text}</p>
      {action}
    </div>
  )
}
