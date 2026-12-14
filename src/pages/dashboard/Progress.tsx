import { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { useSkillSwap } from '../../store/SkillSwapContext'
import { PageHeader, useToast, act } from './common'
import { cn } from '../../lib/utils'

export default function Progress() {
  const { state, memberById, goalsOf, addGoal, logGoalHours, removeGoal, bookingsOf } = useSkillSwap()
  const me = memberById(state.currentMemberId)!
  const goals = goalsOf(me.id)
  const { setToast, ToastEl } = useToast()
  const [showForm, setShowForm] = useState(false)
  const [title, setTitle] = useState('')
  const [skill, setSkill] = useState('')
  const [hours, setHours] = useState(10)
  const [deadline, setDeadline] = useState('')
  const [logFor, setLogFor] = useState<string | null>(null)
  const [logHours, setLogHours] = useState(1)

  const completedSessions = bookingsOf(me.id).filter((b) => b.status === 'Completed')
  const totalGoalHours = goals.reduce((s, g) => s + g.doneHours, 0)

  return (
    <div>
      <PageHeader
        eyebrow="Learning Progress" title="Progress Tracker"
        subtitle="Set goals, log hours and watch your skills grow."
        action={<button onClick={() => setShowForm(!showForm)} className="btn-gold !px-4 !py-2 text-xs"><Plus size={14} /> New Goal</button>}
      />

      {/* summary */}
      <div className="mb-6 grid grid-cols-3 gap-4">
        {[
          { label: 'Active Goals', value: goals.filter((g) => g.doneHours < g.targetHours).length },
          { label: 'Hours Logged', value: totalGoalHours },
          { label: 'Sessions Completed', value: completedSessions.length },
        ].map((s) => (
          <div key={s.label} className="card p-4 text-center">
            <p className="font-display text-3xl font-semibold text-gold-gradient">{s.value}</p>
            <p className="mt-1 text-xs text-mist">{s.label}</p>
          </div>
        ))}
      </div>

      {showForm && (
        <form
          className="card mb-6 grid gap-3 p-5 sm:grid-cols-2"
          onSubmit={(e) => {
            e.preventDefault()
            act(addGoal(me.id, { title, skill, targetHours: hours, deadline: deadline || undefined }), 'Goal created!', setToast)
            setShowForm(false); setTitle(''); setSkill(''); setHours(10); setDeadline('')
          }}
        >
          <input required className="input" placeholder="Goal title (e.g. Ship portfolio app)" value={title} onChange={(e) => setTitle(e.target.value)} />
          <input required className="input" placeholder="Skill (e.g. React)" value={skill} onChange={(e) => setSkill(e.target.value)} />
          <input required type="number" min={1} className="input" placeholder="Target hours" value={hours} onChange={(e) => setHours(+e.target.value)} />
          <input type="date" className="input" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
          <button className="btn-gold sm:col-span-2">Create Goal</button>
        </form>
      )}

      {goals.length === 0 ? (
        <div className="card py-14 text-center text-sm text-mist">No learning goals yet — create one to start tracking.</div>
      ) : (
        <div className="space-y-4">
          {goals.map((g) => {
            const pct = Math.min(100, Math.round((g.doneHours / g.targetHours) * 100))
            const done = g.doneHours >= g.targetHours
            return (
              <div key={g.id} className="card p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-display text-lg font-semibold text-cream">{g.title}</h3>
                      {done && <span className="chip !border-emerald-400/40 !text-emerald-300">Completed</span>}
                    </div>
                    <p className="mt-0.5 text-xs text-mist">{g.skill}{g.deadline ? ` · due ${new Date(g.deadline).toLocaleDateString()}` : ''}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => setLogFor(logFor === g.id ? null : g.id)} className="btn-ghost !px-3 !py-1.5 text-xs">+ Log hours</button>
                    <button onClick={() => act(removeGoal(g.id, me.id), 'Goal removed', setToast)} className="rounded-lg p-2 text-mist hover:text-red-300"><Trash2 size={15} /></button>
                  </div>
                </div>
                <div className="mt-3">
                  <div className="flex justify-between text-[11px] text-mist">
                    <span>{g.doneHours}h / {g.targetHours}h</span><span>{pct}%</span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-white/[0.06]">
                    <div className={cn('h-full rounded-full transition-all duration-700', done ? 'bg-emerald-400' : 'bg-gradient-to-r from-gold-soft to-gold')} style={{ width: `${pct}%` }} />
                  </div>
                </div>
                {logFor === g.id && (
                  <form
                    className="mt-3 flex items-center gap-2"
                    onSubmit={(e) => { e.preventDefault(); act(logGoalHours(g.id, me.id, logHours), `Logged ${logHours}h!`, setToast); setLogFor(null) }}
                  >
                    <input type="number" min={0.5} step={0.5} className="input !w-28 !py-1.5 text-xs" value={logHours} onChange={(e) => setLogHours(+e.target.value)} />
                    <span className="text-xs text-mist">hours</span>
                    <button className="btn-gold !px-3 !py-1.5 text-xs">Log</button>
                  </form>
                )}
              </div>
            )
          })}
        </div>
      )}
      {ToastEl}
    </div>
  )
}
