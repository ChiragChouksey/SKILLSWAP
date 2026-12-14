import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarDays, Search, Users, Wallet } from 'lucide-react'
import { useSkillSwap } from '../../store/SkillSwapContext'
import { Avatar } from '../../components/ui'
import { PageHeader } from './common'

export default function Discover() {
  const { state, memberById } = useSkillSwap()
  const [q, setQ] = useState('')
  const query = q.trim().toLowerCase()

  const offers = useMemo(() => state.offers.filter((o) =>
    !query || o.title.toLowerCase().includes(query) || o.category.toLowerCase().includes(query) ||
    state.members.find((m) => m.id === o.mentorId)?.name.toLowerCase().includes(query)),
  [state.offers, state.members, query])
  const members = useMemo(() => state.members.filter((m) =>
    !query || m.name.toLowerCase().includes(query) || (m.skillsOffered ?? []).some((s) => s.toLowerCase().includes(query)) || (m.skillsWanted ?? []).some((s) => s.toLowerCase().includes(query))),
  [state.members, query])
  const events = useMemo(() => state.events.filter((e) => !query || e.title.toLowerCase().includes(query) || e.description.toLowerCase().includes(query)), [state.events, query])
  const resources = useMemo(() => state.resources.filter((r) => !query || r.title.toLowerCase().includes(query) || r.description.toLowerCase().includes(query)), [state.resources, query])
  const groups = useMemo(() => state.groups.filter((g) => !query || g.name.toLowerCase().includes(query) || g.topic.toLowerCase().includes(query)), [state.groups, query])
  const circles = useMemo(() => state.circles.filter((c) => !query || c.name.toLowerCase().includes(query) || c.description.toLowerCase().includes(query)), [state.circles, query])

  const empty = !offers.length && !members.length && !events.length && !resources.length && !groups.length && !circles.length

  return (
    <div>
      <PageHeader eyebrow="Discover" title="Global Search" subtitle="Search across skills, people, events and resources." />
      <div className="relative mb-6">
        <Search size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-mist" />
        <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search everything…" className="input !py-3.5 !pl-11 text-base" />
      </div>

      {empty && query && <div className="card py-14 text-center text-sm text-mist">Nothing found for "{q}".</div>}

      <div className="space-y-8">
        <Section title={`Skill Offers (${offers.length})`} to="/app/marketplace">
          {offers.slice(0, 6).map((o) => {
            const mentor = memberById(o.mentorId)
            return (
              <Link key={o.id} to="/app/marketplace" className="card flex items-center justify-between p-3.5 transition hover:border-gold/30">
                <div>
                  <p className="text-sm font-medium text-cream">{o.title}</p>
                  <p className="text-[11px] text-mist">{mentor?.name} · {o.category} · {o.credits} cr</p>
                </div>
                <span className="chip !text-[10px]">{o.level}</span>
              </Link>
            )
          })}
        </Section>
        <Section title={`Members (${members.length})`} to="/app/matches">
          {members.slice(0, 6).map((m) => (
            <Link key={m.id} to="/app/profile" className="card flex items-center gap-3 p-3.5 transition hover:border-gold/30">
              <Avatar member={m} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-cream">{m.name}</p>
                <p className="truncate text-[11px] text-mist">{m.title}</p>
              </div>
            </Link>
          ))}
        </Section>
        <Section title={`Events (${events.length})`} to="/app/events">
          {events.slice(0, 4).map((e) => (
            <Link key={e.id} to="/app/events" className="card flex items-center gap-3 p-3.5 transition hover:border-gold/30">
              <CalendarDays size={16} className="shrink-0 text-gold" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-cream">{e.title}</p>
                <p className="text-[11px] text-mist">{e.type} · {new Date(e.dateISO).toLocaleDateString()}</p>
              </div>
            </Link>
          ))}
        </Section>
        <Section title={`Resources (${resources.length})`} to="/app/resources">
          {resources.slice(0, 4).map((r) => (
            <Link key={r.id} to="/app/resources" className="card flex items-center gap-3 p-3.5 transition hover:border-gold/30">
              <Wallet size={16} className="shrink-0 text-gold" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-cream">{r.title}</p>
                <p className="text-[11px] text-mist">{r.type} · {r.category}</p>
              </div>
            </Link>
          ))}
        </Section>
        <Section title={`Study Groups (${groups.length})`} to="/app/groups">
          {groups.slice(0, 4).map((g) => (
            <Link key={g.id} to="/app/groups" className="card flex items-center gap-3 p-3.5 transition hover:border-gold/30">
              <Users size={16} className="shrink-0 text-gold" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-cream">{g.name}</p>
                <p className="text-[11px] text-mist">{g.memberIds.length} members · {g.topic}</p>
              </div>
            </Link>
          ))}
        </Section>
        <Section title={`Circles (${circles.length})`} to="/app/circles">
          {circles.slice(0, 4).map((c) => (
            <Link key={c.id} to="/app/circles" className="card flex items-center gap-3 p-3.5 transition hover:border-gold/30">
              <Users size={16} className="shrink-0 text-gold" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-cream">{c.name}</p>
                <p className="text-[11px] text-mist">{c.memberIds.length} members · {c.category}</p>
              </div>
            </Link>
          ))}
        </Section>
      </div>
    </div>
  )
}

function Section({ title, to, children }: { title: string; to: string; children: React.ReactNode }) {
  const items = Array.isArray(children) ? children.filter(Boolean) : children
  const empty = !items || (Array.isArray(items) && items.length === 0)
  if (empty) return null
  return (
    <section>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-cream">{title}</h2>
        <Link to={to} className="text-xs text-gold-light hover:underline">View all</Link>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">{children}</div>
    </section>
  )
}
