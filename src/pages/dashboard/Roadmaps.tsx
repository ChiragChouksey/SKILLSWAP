import { useState } from 'react'
import { CheckCircle2, Circle, Loader2, Plus, Sparkles, Trash2 } from 'lucide-react'
import { useSkillSwap } from '../../store/SkillSwapContext'
import { PageHeader, useToast, act } from './common'
import { cn } from '../../lib/utils'
import { streamChat } from '../../lib/aiClient'

export default function Roadmaps() {
  const { state, memberById, roadmapsOf, addRoadmap, toggleRoadmapStep, removeRoadmap } = useSkillSwap()
  const me = memberById(state.currentMemberId)!
  const roadmaps = roadmapsOf(me.id)
  const { setToast, ToastEl } = useToast()

  const [showForm, setShowForm] = useState(false)
  const [skill, setSkill] = useState('')
  const [title, setTitle] = useState('')
  const [stepsText, setStepsText] = useState('')
  const [aiLoading, setAiLoading] = useState(false)
  const [aiError, setAiError] = useState<string | null>(null)

  const parseSteps = (text: string) => text.split('\n').map((s) => s.replace(/^[-*•\d.)\s]+/, '').trim()).filter(Boolean)

  const generateAI = async () => {
    if (!skill.trim()) { setAiError('Enter a skill first.'); return }
    setAiLoading(true); setAiError(null)
    try {
      let acc = ''
      for await (const d of streamChat({
        messages: [{ role: 'user', text: `Create a 6-step beginner-to-advanced learning roadmap for "${skill}" for a college student. Reply ONLY as a JSON array of strings, no markdown.` }],
      })) acc += d
      const match = acc.match(/\[[\s\S]*\]/)
      if (!match) throw new Error('AI returned an unexpected format. Try again.')
      const steps = JSON.parse(match[0]) as string[]
      setStepsText(steps.join('\n'))
      if (!title) setTitle(`${skill} Roadmap`)
    } catch (e: any) {
      setAiError(e?.message ?? 'AI generation failed.')
    } finally {
      setAiLoading(false)
    }
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const steps = parseSteps(stepsText)
    act(addRoadmap(me.id, { title: title || `${skill} Roadmap`, skill, steps, aiGenerated: aiLoading || !!stepsText }), 'Roadmap created!', setToast)
    setShowForm(false); setSkill(''); setTitle(''); setStepsText(''); setAiError(null)
  }

  return (
    <div>
      <PageHeader
        eyebrow="Learning Roadmaps" title="Structured Learning Paths"
        subtitle="Step-by-step roadmaps to master any skill — manual or AI-generated."
        action={<button onClick={() => setShowForm(!showForm)} className="btn-gold !px-4 !py-2 text-xs"><Plus size={14} /> New Roadmap</button>}
      />

      {showForm && (
        <form onSubmit={submit} className="card mb-6 space-y-4 p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Skill *</label>
              <input required className="input" value={skill} onChange={(e) => setSkill(e.target.value)} placeholder="e.g. Machine Learning" />
            </div>
            <div>
              <label className="label">Roadmap title</label>
              <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Defaults to skill name" />
            </div>
          </div>
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="label !mb-0">Steps (one per line) *</label>
              <button type="button" onClick={generateAI} disabled={aiLoading} className="flex items-center gap-1.5 text-xs text-gold-light hover:underline disabled:opacity-50">
                {aiLoading ? <Loader2 size={12} className="animate-spin" /> : <Sparkles size={12} />} Generate with AI
              </button>
            </div>
            <textarea required className="input min-h-[140px] font-mono text-xs" value={stepsText} onChange={(e) => setStepsText(e.target.value)} placeholder={'1. Learn the basics\n2. Practice daily\n3. Build a project'} />
            {aiError && <p className="mt-1.5 text-xs text-red-300">{aiError}</p>}
          </div>
          <div className="flex gap-2">
            <button className="btn-gold flex-1">Save Roadmap</button>
            <button type="button" onClick={() => setShowForm(false)} className="btn-ghost">Cancel</button>
          </div>
        </form>
      )}

      {roadmaps.length === 0 ? (
        <div className="card py-14 text-center text-sm text-mist">No roadmaps yet — create one manually or let AI draft it.</div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {roadmaps.map((rm) => {
            const done = rm.steps.filter((s) => s.done).length
            const pct = Math.round((done / rm.steps.length) * 100)
            return (
              <div key={rm.id} className="card p-5">
                <div className="mb-1 flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-lg font-semibold text-cream">{rm.title}</h3>
                    <p className="text-xs text-mist">{rm.skill} · {done}/{rm.steps.length} steps{rm.aiGenerated ? ' · ✦ AI-assisted' : ''}</p>
                  </div>
                  <button onClick={() => act(removeRoadmap(rm.id, me.id), 'Roadmap deleted', setToast)} className="rounded-lg p-1.5 text-mist hover:text-red-300"><Trash2 size={15} /></button>
                </div>
                <div className="mb-4 mt-2 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                  <div className="h-full rounded-full bg-gradient-to-r from-gold-soft to-gold transition-all" style={{ width: `${pct}%` }} />
                </div>
                <ul className="space-y-1.5">
                  {rm.steps.map((s, i) => (
                    <li key={i}>
                      <button
                        onClick={() => act(toggleRoadmapStep(rm.id, i, me.id), s.done ? 'Step unchecked' : 'Step completed!', setToast)}
                        className={cn('flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left text-xs transition hover:bg-white/[0.03]', s.done ? 'text-mist line-through' : 'text-cream/90')}
                      >
                        {s.done ? <CheckCircle2 size={15} className="shrink-0 text-emerald-400" /> : <Circle size={15} className="shrink-0 text-mist/50" />}
                        {s.title}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )
          })}
        </div>
      )}
      {ToastEl}
    </div>
  )
}
