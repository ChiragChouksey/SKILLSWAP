import { useState } from 'react'
import { CalendarCheck, Pencil, Star, X } from 'lucide-react'
import { useSkillSwap } from '../../store/SkillSwapContext'
import { Avatar, Stars } from '../../components/ui'
import { PageHeader, useToast, act } from './common'

export default function Profile() {
  const { state, memberById, balanceOf, earnedOf, bookingsOf, mentorBookingsOf, mentorRating, updateProfile } = useSkillSwap()
  const me = memberById(state.currentMemberId)!
  const { setToast, ToastEl } = useToast()
  const [editing, setEditing] = useState(false)

  const [bio, setBio] = useState(me.bio ?? '')
  const [offered, setOffered] = useState((me.skillsOffered ?? []).join(', '))
  const [wanted, setWanted] = useState((me.skillsWanted ?? []).join(', '))
  const [interests, setInterests] = useState((me.interests ?? []).join(', '))
  const [year, setYear] = useState(me.year ?? '')

  const rating = mentorRating(me.id)
  const completedAsLearner = bookingsOf(me.id).filter((b) => b.status === 'Completed').length
  const completedAsMentor = mentorBookingsOf(me.id).filter((b) => b.status === 'Completed').length
  const sessionsAttended = completedAsLearner + completedAsMentor

  const save = () => {
    const split = (s: string) => s.split(',').map((x) => x.trim()).filter(Boolean)
    act(updateProfile(me.id, { bio, skillsOffered: split(offered), skillsWanted: split(wanted), interests: split(interests), year }), 'Profile updated!', setToast)
    setEditing(false)
  }

  return (
    <div>
      <PageHeader eyebrow="Profile" title="My Profile" subtitle="Your skill portfolio and reputation." />

      {/* Header card */}
      <div className="card relative mb-6 overflow-hidden p-6">
        <div className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-gold/10 blur-3xl" />
        <div className="flex flex-wrap items-center gap-5">
          <Avatar member={me} size="xl" />
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-2xl font-semibold text-cream">{me.name}</h2>
            <p className="text-sm text-gold-light">{me.title}</p>
            <p className="mt-0.5 text-xs text-mist">{me.college} · {me.year}</p>
            {rating.count > 0 ? (
              <p className="mt-2 flex items-center gap-1.5 text-xs text-mist">
                <Stars value={rating.avg} size={13} /> <span className="text-gold-light font-medium">{rating.avg.toFixed(1)}</span> mentor rating · {rating.count} reviews
              </p>
            ) : <p className="mt-2 text-xs text-mist/60">No mentor ratings yet — complete sessions to earn them.</p>}
          </div>
          <button onClick={() => { setBio(me.bio ?? ''); setOffered((me.skillsOffered ?? []).join(', ')); setWanted((me.skillsWanted ?? []).join(', ')); setInterests((me.interests ?? []).join(', ')); setYear(me.year ?? ''); setEditing(true) }} className="btn-ghost !px-4 !py-2 text-xs"><Pencil size={13} /> Edit Profile</button>
        </div>
        <p className="mt-4 text-sm leading-relaxed text-mist">{me.bio}</p>
        <div className="mt-4 flex flex-wrap gap-1.5">
          {(me.interests ?? []).map((i) => <span key={i} className="chip">{i}</span>)}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 lg:col-span-1">
          {[
            { label: 'Credit Balance', value: balanceOf(me.id), icon: '🪙' },
            { label: 'Credits Earned', value: `+${earnedOf(me.id)}`, icon: '✨' },
            { label: 'Sessions Completed', value: sessionsAttended, icon: '📅' },
            { label: 'As Mentor', value: completedAsMentor, icon: '🎓' },
          ].map((s) => (
            <div key={s.label} className="card p-4">
              <p className="text-lg">{s.icon}</p>
              <p className="mt-1 font-display text-2xl font-semibold text-cream">{s.value}</p>
              <p className="text-[11px] text-mist">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Skills columns */}
        <div className="space-y-4 lg:col-span-2">
          <div className="card p-5">
            <h3 className="mb-3 flex items-center gap-2 font-display text-lg font-semibold text-cream"><Star size={16} className="text-gold" /> Skills I Can Teach</h3>
            <div className="flex flex-wrap gap-1.5">
              {(me.skillsOffered ?? []).length ? me.skillsOffered!.map((s) => <span key={s} className="chip !border-gold/30 !text-gold-light">{s}</span>) : <p className="text-sm text-mist">None listed.</p>}
            </div>
          </div>
          <div className="card p-5">
            <h3 className="mb-3 flex items-center gap-2 font-display text-lg font-semibold text-cream"><CalendarCheck size={16} className="text-gold" /> Skills I Want to Learn</h3>
            <div className="flex flex-wrap gap-1.5">
              {(me.skillsWanted ?? []).length ? me.skillsWanted!.map((s) => <span key={s} className="chip">{s}</span>) : <p className="text-sm text-mist">None listed.</p>}
            </div>
            <p className="mt-3 text-xs text-mist/70">Matching members are suggested on the Smart Matches page based on complementary skills.</p>
          </div>
        </div>
      </div>

      {/* Edit modal */}
      {editing && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm" onClick={() => setEditing(false)}>
          <div className="glass-strong max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl p-6" onClick={(e) => e.stopPropagation()}>
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-xl font-semibold text-cream">Edit Profile</h3>
              <button onClick={() => setEditing(false)} className="rounded-lg p-1.5 text-mist hover:text-cream"><X size={18} /></button>
            </div>
            <div className="space-y-4">
              <div><label className="label">Bio</label><textarea className="input min-h-[80px]" value={bio} onChange={(e) => setBio(e.target.value)} /></div>
              <div><label className="label">Skills I can teach (comma separated)</label><input className="input" value={offered} onChange={(e) => setOffered(e.target.value)} /></div>
              <div><label className="label">Skills I want to learn (comma separated)</label><input className="input" value={wanted} onChange={(e) => setWanted(e.target.value)} /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="label">Interests (comma separated)</label><input className="input" value={interests} onChange={(e) => setInterests(e.target.value)} /></div>
                <div><label className="label">Year</label><input className="input" value={year} onChange={(e) => setYear(e.target.value)} placeholder="3rd Year" /></div>
              </div>
              <button onClick={save} className="btn-gold w-full">Save Profile</button>
            </div>
          </div>
        </div>
      )}
      {ToastEl}
    </div>
  )
}
