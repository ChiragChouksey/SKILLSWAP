import { useMemo, useState } from 'react'
import { CalendarDays, FileText, Link2, MapPin, Play, Plus, Users, Video } from 'lucide-react'
import { useSkillSwap } from '../../store/SkillSwapContext'
import { Avatar } from '../../components/ui'
import { PageHeader, useToast, act } from './common'
import { cn, fmtDateTime } from '../../lib/utils'
import type { Circle, CommunityEvent, Resource, StudyGroup } from '../../types'

/* --------------------------------- CIRCLES --------------------------------- */

export function Circles() {
  const { state, memberById, joinCircle, createCircle } = useSkillSwap()
  const me = memberById(state.currentMemberId)!
  const { setToast, ToastEl } = useToast()
  const [showForm, setShowForm] = useState(false)
  const [name, setName] = useState(''); const [desc, setDesc] = useState(''); const [cat, setCat] = useState('General')

  return (
    <div>
      <PageHeader eyebrow="Community Circles" title="Circles" subtitle="Interest groups for your campus." action={<button onClick={() => setShowForm(!showForm)} className="btn-gold !px-4 !py-2 text-xs"><Plus size={14} /> New Circle</button>} />
      {showForm && (
        <form className="card mb-6 grid gap-3 p-5 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); act(createCircle(me.id, { name, description: desc, category: cat }), 'Circle created!', setToast); setShowForm(false); setName(''); setDesc('') }}>
          <input required className="input" placeholder="Circle name" value={name} onChange={(e) => setName(e.target.value)} />
          <input className="input" placeholder="Category" value={cat} onChange={(e) => setCat(e.target.value)} />
          <input required className="input sm:col-span-2" placeholder="Description" value={desc} onChange={(e) => setDesc(e.target.value)} />
          <button className="btn-gold sm:col-span-2">Create Circle</button>
        </form>
      )}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {state.circles.map((c) => <CircleCard key={c.id} circle={c} me={me.id} onToggle={() => act(joinCircle(c.id, me.id), '', setToast)} />)}
      </div>
      {ToastEl}
    </div>
  )
}

function CircleCard({ circle: c, me, onToggle }: { circle: Circle; me: string; onToggle: () => void }) {
  const { memberById } = useSkillSwap()
  const joined = c.memberIds.includes(me)
  const members = c.memberIds.map((id) => memberById(id)).filter(Boolean).slice(0, 4)
  return (
    <div className="card flex flex-col p-5">
      <div className="mb-3 flex items-center justify-between">
        <span className="chip !text-gold-light">{c.category}</span>
        <Users size={14} className="text-mist" />
      </div>
      <h3 className="font-display text-lg font-semibold text-cream">{c.name}</h3>
      <p className="mt-1 flex-1 text-xs leading-relaxed text-mist">{c.description}</p>
      <div className="mt-4 flex items-center justify-between">
        <div className="flex -space-x-2">
          {members.map((m) => <Avatar key={m!.id} member={m} size="sm" className="ring-2 ring-ink-850" />)}
          <span className="ml-3 text-[11px] text-mist">{c.memberIds.length} members</span>
        </div>
        <button onClick={onToggle} className={cn('rounded-lg px-3 py-1.5 text-xs font-medium transition', joined ? 'border border-white/10 text-mist hover:text-cream' : 'bg-gold/15 text-gold-light hover:bg-gold/25')}>
          {joined ? 'Leave' : 'Join'}
        </button>
      </div>
    </div>
  )
}

/* ------------------------------- STUDY GROUPS ------------------------------ */

export function Groups() {
  const { state, memberById, joinGroup, createGroup } = useSkillSwap()
  const me = memberById(state.currentMemberId)!
  const { setToast, ToastEl } = useToast()
  const [showForm, setShowForm] = useState(false)
  const [f, setF] = useState({ name: '', description: '', topic: '', nextMeeting: '' })

  return (
    <div>
      <PageHeader eyebrow="Study Groups" title="Peer Study Groups" subtitle="Form circles, set meetings, actually show up." action={<button onClick={() => setShowForm(!showForm)} className="btn-gold !px-4 !py-2 text-xs"><Plus size={14} /> New Group</button>} />
      {showForm && (
        <form className="card mb-6 grid gap-3 p-5 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); act(createGroup(me.id, { name: f.name, description: f.description, topic: f.topic, nextMeetingISO: new Date(f.nextMeeting).toISOString() }), 'Group created!', setToast); setShowForm(false); setF({ name: '', description: '', topic: '', nextMeeting: '' }) }}>
          <input required className="input" placeholder="Group name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
          <input className="input" placeholder="Topic" value={f.topic} onChange={(e) => setF({ ...f, topic: e.target.value })} />
          <input required type="datetime-local" className="input" value={f.nextMeeting} onChange={(e) => setF({ ...f, nextMeeting: e.target.value })} />
          <input required className="input" placeholder="Description" value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} />
          <button className="btn-gold sm:col-span-2">Create Group</button>
        </form>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        {state.groups.map((g) => <GroupCard key={g.id} group={g} me={me.id} onToggle={() => act(joinGroup(g.id, me.id), '', setToast)} />)}
      </div>
      {ToastEl}
    </div>
  )
}

function GroupCard({ group: g, me, onToggle }: { group: StudyGroup; me: string; onToggle: () => void }) {
  const joined = g.memberIds.includes(me)
  const next = new Date(g.nextMeetingISO)
  return (
    <div className="card p-5">
      <div className="mb-2 flex items-center justify-between">
        <span className="chip !text-gold-light">{g.topic || 'Study'}</span>
        <span className="flex items-center gap-1 text-[11px] text-mist"><CalendarDays size={11} /> {next.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })} · {next.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</span>
      </div>
      <h3 className="font-display text-lg font-semibold text-cream">{g.name}</h3>
      <p className="mt-1 text-xs leading-relaxed text-mist">{g.description}</p>
      <div className="mt-4 flex items-center justify-between">
        <span className="text-[11px] text-mist">{g.memberIds.length} members</span>
        <button onClick={onToggle} className={cn('rounded-lg px-3 py-1.5 text-xs font-medium transition', joined ? 'border border-white/10 text-mist hover:text-cream' : 'bg-gold/15 text-gold-light hover:bg-gold/25')}>
          {joined ? 'Leave' : 'Join Group'}
        </button>
      </div>
    </div>
  )
}

/* -------------------------------- RESOURCES ------------------------------- */

const RTYPES: Resource['type'][] = ['PDF', 'Video', 'Notes', 'Link']
const TYPE_ICON = { PDF: FileText, Video: Video, Notes: FileText, Link: Link2 }

export function Resources() {
  const { state, memberById, toggleBookmark, isBookmarked } = useSkillSwap()
  const me = memberById(state.currentMemberId)!
  const [type, setType] = useState('All')
  const [q, setQ] = useState('')
  const { setToast, ToastEl } = useToast()

  const filtered = useMemo(() => state.resources.filter((r) =>
    (type === 'All' || r.type === type) &&
    (!q || r.title.toLowerCase().includes(q.toLowerCase()) || r.category.toLowerCase().includes(q.toLowerCase())),
  ), [state.resources, type, q])

  return (
    <div>
      <PageHeader eyebrow="Resource Library" title="Shared Resources" subtitle="Notes, PDFs, videos and links from your peers." />
      <div className="mb-5 flex flex-wrap gap-2">
        {['All', ...RTYPES].map((t) => (
          <button key={t} onClick={() => setType(t)} className={cn('chip transition', type === t && '!border-gold/50 !text-gold-light')}>{t}</button>
        ))}
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search resources…" className="input !w-48 !py-2 text-xs" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((r) => {
          const Icon = TYPE_ICON[r.type]
          const uploader = memberById(r.uploaderId)
          const bm = isBookmarked(me.id, 'resource', r.id)
          return (
            <div key={r.id} className="card flex flex-col p-5">
              <div className="mb-3 flex items-center justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-gold/25 bg-gold/10 text-gold"><Icon size={17} /></span>
                <span className="chip !text-[10px]">{r.type}</span>
              </div>
              <h3 className="font-display text-base font-semibold text-cream">{r.title}</h3>
              <p className="mt-1 flex-1 text-xs leading-relaxed text-mist">{r.description}</p>
              <div className="mt-4 flex items-center justify-between border-t border-white/[0.05] pt-3">
                <span className="text-[11px] text-mist">by {uploader?.name.split(' ')[0]} · {r.category}</span>
                <div className="flex gap-2">
                  {r.url && r.url !== '#' && <a href={r.url} target="_blank" rel="noreferrer" className="text-[11px] text-gold-light hover:underline">Open</a>}
                  <button onClick={() => act(toggleBookmark(me.id, 'resource', r.id), bm ? 'Removed from saved.' : 'Saved!', setToast)} className={cn('text-[11px]', bm ? 'text-gold-light' : 'text-mist hover:text-gold-light')}>{bm ? '★ Saved' : '☆ Save'}</button>
                </div>
              </div>
            </div>
          )
        })}
      </div>
      {filtered.length === 0 && <div className="card py-12 text-center text-sm text-mist">No resources match.</div>}
      {ToastEl}
    </div>
  )
}

/* --------------------------------- EVENTS --------------------------------- */

export function Events() {
  const { state, memberById, rsvpEvent, createEvent } = useSkillSwap()
  const me = memberById(state.currentMemberId)!
  const { setToast, ToastEl } = useToast()
  const [showForm, setShowForm] = useState(false)
  const [f, setF] = useState({ title: '', description: '', type: 'Workshop' as CommunityEvent['type'], date: '', location: '' })

  return (
    <div>
      <PageHeader eyebrow="Community Events" title="Events & Workshops" subtitle="Hack nights, reviews and paper circles." action={<button onClick={() => setShowForm(!showForm)} className="btn-gold !px-4 !py-2 text-xs"><Plus size={14} /> Host Event</button>} />
      {showForm && (
        <form className="card mb-6 grid gap-3 p-5 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); act(createEvent(me.id, { title: f.title, description: f.description, type: f.type, dateISO: new Date(f.date).toISOString(), location: f.location }), 'Event published!', setToast); setShowForm(false); setF({ title: '', description: '', type: 'Workshop', date: '', location: '' }) }}>
          <input required className="input" placeholder="Event title" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} />
          <select className="input" value={f.type} onChange={(e) => setF({ ...f, type: e.target.value as CommunityEvent['type'] })}>{['Workshop', 'Webinar', 'Meetup', 'Contest'].map((t) => <option key={t}>{t}</option>)}</select>
          <input required type="datetime-local" className="input" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} />
          <input required className="input" placeholder="Location" value={f.location} onChange={(e) => setF({ ...f, location: e.target.value })} />
          <input required className="input sm:col-span-2" placeholder="Description" value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} />
          <button className="btn-gold sm:col-span-2">Publish Event</button>
        </form>
      )}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {state.events.map((ev) => {
          const organizer = memberById(ev.organizerId)
          const going = ev.attendeeIds.includes(me.id)
          const Icon = ev.type === 'Webinar' ? Video : ev.type === 'Contest' ? Play : CalendarDays
          return (
            <div key={ev.id} className="card flex flex-col p-5">
              <div className="mb-3 flex items-center justify-between">
                <span className="chip !text-gold-light">{ev.type}</span>
                <Icon size={15} className="text-gold/70" />
              </div>
              <h3 className="font-display text-lg font-semibold text-cream">{ev.title}</h3>
              <p className="mt-1 flex-1 text-xs leading-relaxed text-mist">{ev.description}</p>
              <div className="mt-4 space-y-1 text-[11px] text-mist">
                <p className="flex items-center gap-1.5"><CalendarDays size={11} className="text-gold/70" />{fmtDateTime(ev.dateISO)}</p>
                <p className="flex items-center gap-1.5"><MapPin size={11} className="text-gold/70" />{ev.location}</p>
                <p>by {organizer?.name}</p>
              </div>
              <button
                onClick={() => act(rsvpEvent(ev.id, me.id), going ? 'RSVP removed.' : `You're going to ${ev.title}!`, setToast)}
                className={cn('mt-4 rounded-lg px-3 py-2 text-xs font-medium transition', going ? 'border border-gold/40 bg-gold/10 text-gold-light' : 'bg-gold/15 text-gold-light hover:bg-gold/25')}
              >
                {going ? `✓ Going · ${ev.attendeeIds.length}` : `RSVP · ${ev.attendeeIds.length} going`}
              </button>
            </div>
          )
        })}
      </div>
      {ToastEl}
    </div>
  )
}
