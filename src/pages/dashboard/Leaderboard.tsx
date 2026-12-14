import { useMemo } from 'react'
import { Trophy } from 'lucide-react'
import { useSkillSwap } from '../../store/SkillSwapContext'
import { Avatar, Stars } from '../../components/ui'
import { cn } from '../../lib/utils'

export default function Leaderboard() {
  const { state, mentorRating, ledgerOf } = useSkillSwap()

  const rows = useMemo(() => {
    return state.members.map((m) => {
      const earnings = ledgerOf(m.id)
        .filter((t) => t.type === 'Mentor Earnings')
        .reduce((s, t) => s + t.amount, 0)
      const sessions = state.bookings.filter((b) => b.mentorId === m.id && b.status === 'Completed').length
      const rating = mentorRating(m.id)
      const offers = state.offers.filter((o) => o.mentorId === m.id).length
      return { member: m, earnings, sessions, rating, offers }
    }).sort((a, b) => b.sessions - a.sessions || b.earnings - a.earnings || b.rating.avg - a.rating.avg)
  }, [state.members, state.bookings, state.offers, ledgerOf, mentorRating])

  return (
    <div>
      <div className="mb-6">
        <p className="text-xs uppercase tracking-widest text-gold/70">Leaderboard</p>
        <h1 className="mt-1 font-display text-3xl font-semibold text-cream">Mentor Leaderboard</h1>
        <p className="mt-1 text-sm text-mist">Ranked by completed sessions, then credits earned.</p>
      </div>

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/[0.06] text-left text-[11px] uppercase tracking-wider text-mist">
              <th className="px-5 py-3.5 font-medium">#</th>
              <th className="px-5 py-3.5 font-medium">Mentor</th>
              <th className="px-5 py-3.5 font-medium">Offers</th>
              <th className="px-5 py-3.5 font-medium">Sessions</th>
              <th className="px-5 py-3.5 font-medium">Avg Rating</th>
              <th className="px-5 py-3.5 text-right font-medium">Credits Earned</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => {
              const isMe = r.member.id === state.currentMemberId
              return (
                <tr key={r.member.id} className={cn('border-b border-white/[0.04] transition', isMe && 'bg-gold/[0.06]')}>
                  <td className="px-5 py-3.5">
                    <span className={cn(
                      'flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold',
                      i === 0 ? 'bg-gold text-ink-950' : i === 1 ? 'bg-gold-soft/40 text-gold-light' : i === 2 ? 'bg-gold-muted/30 text-gold-light' : 'bg-white/5 text-mist',
                    )}>
                      {i === 0 ? <Trophy size={14} /> : i + 1}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <Avatar member={r.member} size="sm" />
                      <div>
                        <p className="font-medium text-cream">{r.member.name}{isMe && <span className="ml-2 text-[10px] text-gold-light">(you)</span>}</p>
                        <p className="text-[11px] text-mist">{r.member.title}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-mist">{r.offers}</td>
                  <td className="px-5 py-3.5 text-mist">{r.sessions}</td>
                  <td className="px-5 py-3.5">
                    {r.rating.count > 0 ? (
                      <span className="flex items-center gap-1.5 text-gold-light"><Stars value={r.rating.avg} size={12} /> {r.rating.avg.toFixed(1)}</span>
                    ) : <span className="text-mist/50">—</span>}
                  </td>
                  <td className="px-5 py-3.5 text-right font-semibold text-gold-light">+{r.earnings}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
