import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Bot, Mic, MicOff, Send, Sparkles, Square, Trash2, User, Volume2, X,
} from 'lucide-react'
import { useSkillSwap } from '../store/SkillSwapContext'
import { streamChat, LiveVoiceSession, type VoiceState } from '../lib/aiClient'
import { cn, timeAgo } from '../lib/utils'

const QUICK = [
  'How do credits work?',
  'Find me a Python mentor',
  'Explain the refund policy',
  'Suggest a learning roadmap',
]

export function AIAssistant() {
  const { state, memberById, balanceOf, bookingsOf, aiHistory, appendAI, clearAI } = useSkillSwap()
  const member = memberById(state.currentMemberId)
  const [open, setOpen] = useState(false)
  const [tab, setTab] = useState<'text' | 'voice'>('text')
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [streaming, setStreaming] = useState('')
  const abortRef = useRef<AbortController | null>(null)
  const bottomRef = useRef<HTMLDivElement>(null)
  const history = aiHistory(state.currentMemberId)

  // voice state
  const voiceRef = useRef<LiveVoiceSession | null>(null)
  const [vState, setVState] = useState<VoiceState>('idle')
  const [vLevel, setVLevel] = useState(0)
  const [muted, setMuted] = useState(false)
  const [vUser, setVUser] = useState('')
  const [vModel, setVModel] = useState('')

  const context = useMemo(() => {
    if (!member) return undefined
    return {
      member: { name: member.name, title: member.title, skillsWanted: member.skillsWanted, interests: member.interests },
      balance: balanceOf(member.id),
      upcomingSessions: bookingsOf(member.id)
        .filter((b) => b.status === 'Booked')
        .slice(0, 5)
        .map((b) => ({ skill: state.offers.find((o) => o.id === b.offerId)?.title, when: b.startISO, status: b.status })),
      topOffers: state.offers.slice(0, 8).map((o) => ({ title: o.title, mentor: state.members.find((m) => m.id === o.mentorId)?.name, credits: o.credits, category: o.category })),
    }
  }, [member, state, balanceOf, bookingsOf])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [history.length, streaming, open])

  useEffect(() => () => { voiceRef.current?.stop() }, [])

  const send = async (text?: string) => {
    const msg = (text ?? input).trim()
    if (!msg || sending) return
    setInput('')
    setError(null)
    appendAI(state.currentMemberId, { role: 'user', text: msg })
    setSending(true)
    setStreaming('')
    abortRef.current = new AbortController()
    let acc = ''
    try {
      for await (const delta of streamChat({
        messages: [...history.map((h) => ({ role: h.role, text: h.text })), { role: 'user' as const, text: msg }],
        context,
        signal: abortRef.current.signal,
      })) {
        acc += delta
        setStreaming(acc)
      }
      if (acc) appendAI(state.currentMemberId, { role: 'model', text: acc })
    } catch (e: any) {
      if (e?.name !== 'AbortError') setError(e?.message ?? 'AI is unavailable right now.')
    } finally {
      setSending(false)
      setStreaming('')
    }
  }

  const startVoice = async () => {
    setError(null)
    setVUser(''); setVModel('')
    const session = new LiveVoiceSession({
      onState: setVState,
      onUserTranscript: (t) => { setVUser((p) => p + t); appendAI(state.currentMemberId, { role: 'user', text: `[voice] ${t}` }) },
      onModelTranscript: (t) => { setVModel((p) => p + t); appendAI(state.currentMemberId, { role: 'model', text: `[voice] ${t}` }) },
      onAudioLevel: setVLevel,
    })
    voiceRef.current = session
    try {
      await session.start(
        'You are SkillSwap AI voice assistant inside SkillSwap, a student peer skill-exchange app using time credits. Be warm, concise and speak naturally in the user\'s language (English, Hindi, Hinglish or multilingual). Help with skills, credits, bookings, sessions, learning and community. Never claim to perform financial actions.',
      )
    } catch (e: any) {
      setError(e?.message ?? 'Could not start voice session. Check microphone permission.')
      setVState('error')
    }
  }

  const stopVoice = async () => { await voiceRef.current?.stop(); voiceRef.current = null; setVState('idle') }

  const voiceActive = vState !== 'idle' && vState !== 'ended' && vState !== 'error'

  return (
    <>
      {/* Floating button */}
      <AnimatePresence>
        {!open && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            onClick={() => setOpen(true)}
            className="fixed bottom-5 right-5 z-[70] flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-gold-light to-gold-deep text-ink-950 shadow-gold transition hover:scale-105"
            aria-label="Open SkillSwap AI assistant"
          >
            <Bot size={24} />
            <span className="absolute -right-1 -top-1 flex h-4 w-4">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
              <span className="relative inline-flex h-4 w-4 rounded-full border-2 border-ink-950 bg-emerald-400" />
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed bottom-5 right-5 z-[70] flex h-[560px] w-[calc(100vw-2rem)] max-w-md flex-col overflow-hidden rounded-2xl border border-gold/25 bg-ink-900/95 shadow-2xl backdrop-blur-xl sm:bottom-6 sm:right-6"
            initial={{ opacity: 0, y: 30, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.96 }}
            transition={{ type: 'spring', damping: 26, stiffness: 320 }}
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/[0.07] bg-gradient-to-r from-gold/[0.08] to-transparent px-4 py-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gold/15 text-gold"><Sparkles size={17} /></span>
                <div>
                  <p className="text-sm font-semibold text-cream">SkillSwap AI</p>
                  <p className="text-[10px] text-mist">Your Learning Companion · {tab === 'voice' ? 'Voice mode' : 'Text mode'}</p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <div className="mr-1 flex rounded-lg border border-white/10 p-0.5 text-[10px]">
                  {(['text', 'voice'] as const).map((t) => (
                    <button key={t} onClick={() => setTab(t)} className={cn('rounded-md px-2 py-1 capitalize transition', tab === t ? 'bg-gold/20 text-gold-light' : 'text-mist hover:text-cream')}>{t}</button>
                  ))}
                </div>
                <button onClick={() => { if (voiceActive) stopVoice(); clearAI(state.currentMemberId) }} className="rounded-lg p-1.5 text-mist transition hover:bg-white/5 hover:text-cream" title="New conversation" aria-label="New conversation"><Trash2 size={15} /></button>
                <button onClick={() => setOpen(false)} className="rounded-lg p-1.5 text-mist transition hover:bg-white/5 hover:text-cream" aria-label="Close"><X size={16} /></button>
              </div>
            </div>

            {tab === 'text' ? (
              <>
                {/* Messages */}
                <div className="flex-1 space-y-3 overflow-y-auto p-4">
                  {history.length === 0 && !streaming && (
                    <div className="flex h-full flex-col items-center justify-center text-center">
                      <Bot size={36} className="mb-3 text-gold/60" />
                      <p className="text-sm font-medium text-cream">Hi {member?.name.split(' ')[0]}! 👋</p>
                      <p className="mt-1 max-w-[240px] text-xs text-mist">Ask me anything about SkillSwap — credits, bookings, skills, roadmaps.</p>
                      <div className="mt-4 flex flex-wrap justify-center gap-1.5">
                        {QUICK.map((q) => (
                          <button key={q} onClick={() => send(q)} className="chip !text-[11px] transition hover:!border-gold/40 hover:!text-gold-light">{q}</button>
                        ))}
                      </div>
                    </div>
                  )}
                  {history.map((m) => (
                    <div key={m.id} className={cn('flex gap-2', m.role === 'user' ? 'flex-row-reverse' : '')}>
                      <span className={cn('mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full', m.role === 'user' ? 'bg-gold/20 text-gold-light' : 'bg-white/10 text-mist')}>
                        {m.role === 'user' ? <User size={12} /> : <Bot size={12} />}
                      </span>
                      <div className={cn('max-w-[80%] rounded-2xl px-3 py-2 text-xs leading-relaxed', m.role === 'user' ? 'bg-gold/15 text-cream' : 'bg-white/[0.05] text-cream/90')}>
                        <p className="whitespace-pre-wrap">{m.text}</p>
                        <p className="mt-1 text-[9px] text-mist/50">{timeAgo(new Date(m.ts).toISOString())}</p>
                      </div>
                    </div>
                  ))}
                  {streaming && (
                    <div className="flex gap-2">
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/10 text-mist"><Bot size={12} /></span>
                      <div className="max-w-[80%] rounded-2xl bg-white/[0.05] px-3 py-2 text-xs leading-relaxed text-cream/90">
                        <p className="whitespace-pre-wrap">{streaming}<span className="ml-0.5 inline-block h-3 w-1.5 animate-pulse bg-gold align-middle" /></p>
                      </div>
                    </div>
                  )}
                  {sending && !streaming && (
                    <div className="flex gap-2">
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/10 text-mist"><Bot size={12} /></span>
                      <div className="flex gap-1 rounded-2xl bg-white/[0.05] px-3 py-3">
                        {[0, 1, 2].map((i) => <span key={i} className="h-1.5 w-1.5 animate-bounce rounded-full bg-gold" style={{ animationDelay: `${i * 150}ms` }} />)}
                      </div>
                    </div>
                  )}
                  {error && (
                    <div className="rounded-xl border border-red-400/30 bg-red-400/10 p-3 text-xs text-red-200">
                      {error}
                      <button onClick={() => history.length && send(history[history.length - 1].text)} className="ml-2 font-medium text-red-300 underline">Retry</button>
                    </div>
                  )}
                  <div ref={bottomRef} />
                </div>

                {/* Input */}
                <form
                  className="border-t border-white/[0.07] p-3"
                  onSubmit={(e) => { e.preventDefault(); send() }}
                >
                  <div className="flex items-end gap-2">
                    <textarea
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() } }}
                      placeholder="Ask SkillSwap AI…"
                      rows={1}
                      className="input max-h-28 flex-1 resize-none !py-2.5 text-xs"
                    />
                    <button type="submit" disabled={!input.trim() || sending} className="btn-gold !h-9 !w-9 !rounded-xl !p-0" aria-label="Send">
                      <Send size={15} />
                    </button>
                  </div>
                  <p className="mt-1.5 text-center text-[9px] text-mist/50">AI can explain & guide — it never moves credits or bookings. Powered by Gemini.</p>
                </form>
              </>
            ) : (
              /* ------------------------------ VOICE MODE ------------------------------ */
              <div className="flex flex-1 flex-col items-center justify-center p-6">
                {vState === 'idle' || vState === 'ended' || vState === 'error' ? (
                  <>
                    <button
                      onClick={startVoice}
                      className="group relative mb-5 flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-gold-light to-gold-deep text-ink-950 shadow-gold transition hover:scale-105"
                    >
                      <Mic size={34} />
                      <span className="absolute inset-0 animate-ping rounded-full bg-gold/20" />
                    </button>
                    <p className="text-sm font-medium text-cream">Tap to talk to SkillSwap AI</p>
                    <p className="mt-1 max-w-[260px] text-center text-xs text-mist">Real-time voice via Gemini Live API — English, Hindi & Hinglish.</p>
                    {vState === 'error' && <p className="mt-3 text-xs text-red-300">{error ?? 'Voice unavailable.'}</p>}
                    {error && vState !== 'error' && <p className="mt-3 text-xs text-red-300">{error}</p>}
                  </>
                ) : (
                  <>
                    {/* Visualiser */}
                    <div className="relative mb-6 flex h-28 w-28 items-center justify-center">
                      {[0, 1, 2].map((i) => (
                        <span
                          key={i}
                          className={cn('absolute rounded-full border transition-all duration-150', vState === 'speaking' ? 'border-gold/50' : 'border-gold/25')}
                          style={{
                            width: 56 + i * 36 + vLevel * (18 + i * 10),
                            height: 56 + i * 36 + vLevel * (18 + i * 10),
                            opacity: 1 - i * 0.28,
                          }}
                        />
                      ))}
                      <span className={cn('flex h-14 w-14 items-center justify-center rounded-full', vState === 'speaking' ? 'bg-gold text-ink-950' : 'bg-white/10 text-gold-light')}>
                        {vState === 'speaking' ? <Volume2 size={22} /> : <Mic size={22} />}
                      </span>
                    </div>
                    <p className={cn('mb-1 text-xs font-semibold uppercase tracking-widest', vState === 'speaking' ? 'text-gold-light' : 'text-mist')}>
                      {vState === 'connecting' ? 'Connecting…' : vState === 'thinking' ? 'Thinking…' : vState === 'speaking' ? 'Speaking' : 'Listening'}
                    </p>
                    {(vUser || vModel) && (
                      <div className="mb-4 max-h-28 w-full space-y-1.5 overflow-y-auto rounded-xl bg-white/[0.03] p-3 text-[11px]">
                        {vUser && <p className="text-cream/80"><span className="text-gold-light">You:</span> {vUser}</p>}
                        {vModel && <p className="text-mist"><span className="text-gold-light">AI:</span> {vModel}</p>}
                      </div>
                    )}
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => { const m = !muted; setMuted(m); voiceRef.current?.setMuted(m) }}
                        className={cn('flex h-11 w-11 items-center justify-center rounded-full border transition', muted ? 'border-red-400/50 bg-red-400/10 text-red-300' : 'border-white/15 text-mist hover:text-cream')}
                        aria-label={muted ? 'Unmute' : 'Mute'}
                      >
                        {muted ? <MicOff size={17} /> : <Mic size={17} />}
                      </button>
                      <button
                        onClick={stopVoice}
                        className="flex h-12 items-center gap-2 rounded-full bg-red-400/15 px-5 text-sm font-medium text-red-300 transition hover:bg-red-400/25"
                      >
                        <Square size={14} /> End session
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
