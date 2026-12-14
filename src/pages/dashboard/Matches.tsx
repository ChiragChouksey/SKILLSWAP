import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Check, Clock, Search, UserPlus, X } from 'lucide-react'
import { useSkillSwap } from '../../store/SkillSwapContext'
import { Avatar } from '../../components/ui'
import { PageHeader, useToast, act } from './common'
import type { Member } from '../../types'

export default function Matches() {
  const { state, memberById, matchesFor, respondMatch, cancelMatchRequest, requestMatch } = useSkillSwap()
  const me = memberById(state.currentMemberId)!
  const { setToast, ToastEl } = useToast()
  const [query, setQuery] = useState('')
  const [noteFor, setNoteFor] = useState<Member | null>(null)
  const [note, setNote] = useState('')

  const myMatches = matchesFor(me.id)
  const incoming = myMatches.filter((m) => m.toId === me.id && m.status === 'pending')
  const outgoing = myMatches.filter((m) => m.fromId === me.id && m.status === 'pending')
  const accepted = myMatches.filter((m) => m.status === 'accepted')
  const rejected = myMatches.filter((m) => m.status === 'rejected')

  const others = useMemo(() => {
    const q = query.trim().toLowerCase()
    const matchedIds = new Set(myMatches.flatMap((m) => [m.fromId, m.toId]))
    return state.members
      .filter((m) => m.id !== me.id && !matchedIds.has(m.id))
      .filter((m) => !q || m.name.toLowerCase().includes(q) || m.skillsOffered?.some((s) => s.toLowerCase().includes(q)) || m.skillsWanted?.some((s) => s.toLowerCase().includes(q)))
  }, [state.members, me.id, myMatches, query])

  const otherOf = (m: { fromId: string; toId: string }) => memberById(m.fromId === me.id ? m.toId : m.fromId)

  return (
    <div>
      <PageHeader eyebrow="Smart Matches" title="Find Your Learning Partners" subtitle="Two-way skill swaps start with a match." />

      {/* Incoming requests */}
      {incoming.length > 0 && (
        <section className="mb-6">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-cream"><Clock size={15} className="text-gold" /> Match Requests</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {incoming.map((m) => {
              const other = otherOf(m)
              return (
                <div key={m.id} className="card flex items-center gap-3 p-4">
                  <Avatar member={other} />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-cream">{other?.name}</p>
                    <p className="truncate text-xs text-mist">{m.note || other?.title}</p>
                  </div>
                  <button onClick={() => act(respondMatch(m.id, me.id, true), 'Match accepted!', setToast)} className="rounded-lg bg-emerald-400/15 px-3 py-1.5 text-xs font-medium text-emerald-300 hover:bg-emerald-400/25"><Check size={13} className="inline" /> Accept</button>
                  <button onClick={() => act(respondMatch(m.id, me.id, false), 'Declined.', setToast)} className="rounded-lg bg-white/[0.05] px-3 py-1.5 text-xs text-mist hover:text-cream"><X size={13} className="inline" /></button>
                </div>
              )
            })}
          </div>
        </section>
      )}

      {outgoing.length > 0 && (
        <section className="mb-6">
          <h2 className="mb-3 text-sm font-semibold text-cream">Sent Requests</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {outgoing.map((m) => {
              const other = otherOf(m)
              return (
                <div key={m.id} className="card flex items-center gap-3 p-4 opacity-80">
                  <Avatar member={other} />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-cream">{other?.name}</p>
                    <p className="text-xs text-mist">Pending…</p>
                  </div>
                  <button onClick={() => act(cancelMatchRequest(m.id, me.id), 'Request withdrawn.', setToast)} className="text-xs text-mist hover:text-red-300">Withdraw</button>
                </div>
              )
            })}
          </div>
        </section>
      )}

      {accepted.length > 0 && (
        <section className="mb-6">
          <h2 className="mb-3 text-sm font-semibold text-cream">Your Matches</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {accepted.map((m) => {
              const other = otherOf(m)
              const conv = state.messages.filter((x) => x.matchId === m.id)
              return (
                <Link key={m.id} to={`/app/messages?with=${other?.id}`} className="card group flex items-center gap-3 p-4 transition hover:border-gold/30">
                  <Avatar member={other} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-cream group-hover:text-gold-light">{other?.name}</p>
                    <p className="truncate text-xs text-mist">{other?.title}</p>
                  </div>
                  {conv.length > 0 && <span className="text-[10px] text-mist/60">{conv.length} msgs</span>}
                  <ArrowRight size={14} className="text-mist transition group-hover:text-gold" />
                </Link>
              )
            })}
          </div>
        </section>
      )}

      {/* Discover members */}
      <section>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-cream">Discover Members</h2>
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-mist" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search members or skills…" className="input !w-56 !py-2 !pl-8 text-xs" />
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {others.map((m) => (
            <div key={m.id} className="card p-4">
              <div className="flex items-center gap-3">
                <Avatar member={m} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-cream">{m.name}</p>
                  <p className="truncate text-xs text-mist">{m.title} · {m.year}</p>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-1">
                {(m.skillsOffered ?? []).slice(0, 3).map((s) => <span key={s} className="chip !px-2 !py-0.5 !text-[10px] !text-gold-light">{s}</span>)}
                {(m.skillsWanted ?? []).slice(0, 2).map((s) => <span key={s} className="chip !px-2 !py-0.5 !text-[10px]">wants {s}</span>)}
              </div>
              <button onClick={() => setNoteFor(m)} className="btn-ghost mt-3 w-full !py-1.5 text-xs"><UserPlus size={13} /> Send Match Request</button>
            </div>
          ))}
          {others.length === 0 && <p className="col-span-full py-8 text-center text-sm text-mist">No members found{query ? ' for that search' : ''}.</p>}
        </div>
      </section>

      {/* Note modal */}
      {noteFor && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm" onClick={() => setNoteFor(null)}>
          <div className="glass-strong w-full max-w-sm rounded-2xl p-5" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-display text-lg font-semibold text-cream">Match with {noteFor.name.split(' ')[0]}?</h3>
            <p className="mt-1 text-xs text-mist">Add a short note (optional) — e.g. what you'll swap.</p>
            <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} className="input mt-3 text-xs" placeholder="I can teach Python, looking to learn Figma…" />
            <div className="mt-4 flex gap-2">
              <button className="btn-gold flex-1 !py-2 text-xs" onClick={() => { act(requestMatch(me.id, noteFor.id, note || undefined), 'Match request sent!', setToast); setNoteFor(null); setNote('') }}>Send Request</button>
              <button className="btn-ghost !py-2 text-xs" onClick={() => setNoteFor(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
      {ToastEl}
      {rejected.length > 0 && null}
    </div>
  )
}
