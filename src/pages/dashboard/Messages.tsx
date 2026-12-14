import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Send } from 'lucide-react'
import { useSkillSwap } from '../../store/SkillSwapContext'
import { Avatar } from '../../components/ui'
import { PageHeader, useToast, act } from './common'
import { cn, timeAgo } from '../../lib/utils'

export default function Messages() {
  const { state, memberById, conversationsFor, conversationFor, sendChat, markChatRead } = useSkillSwap()
  const me = memberById(state.currentMemberId)!
  const [params, setParams] = useSearchParams()
  const withId = params.get('with')
  const [draft, setDraft] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)
  const { setToast, ToastEl } = useToast()

  const convos = conversationsFor(me.id)
  const active = withId ? conversationFor(me.id, withId) : convos[0] ? conversationFor(me.id, convos[0].other.id) : null

  useEffect(() => {
    if (active) markChatRead(active.match.id, me.id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active?.match.id, state.messages.length])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [active?.messages.length])

  const other = active ? memberById(active.match.fromId === me.id ? active.match.toId : active.match.fromId) : null

  const send = () => {
    if (!active || !draft.trim()) return
    act(sendChat(active.match.id, me.id, draft), 'Sent', setToast)
    setDraft('')
  }

  const list = useMemo(() => convos, [convos])

  return (
    <div>
      <PageHeader eyebrow="Messages" title="Chat" subtitle="Real-time peer messaging with your matches." />

      <div className="card flex h-[560px] overflow-hidden">
        {/* Conversation list */}
        <div className={cn('w-full border-r border-white/[0.06] sm:w-64', active && 'hidden sm:block')}>
          {list.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center p-6 text-center">
              <p className="text-sm text-mist">No conversations yet.</p>
              <p className="mt-1 text-xs text-mist/70">Accept a match request to start chatting.</p>
            </div>
          ) : (
            <div className="h-full overflow-y-auto">
              {list.map((c) => (
                <button
                  key={c.match.id}
                  onClick={() => setParams({ with: c.other.id })}
                  className={cn(
                    'flex w-full items-center gap-3 border-b border-white/[0.04] px-4 py-3 text-left transition',
                    active?.match.id === c.match.id ? 'bg-gold/[0.07]' : 'hover:bg-white/[0.03]',
                  )}
                >
                  <div className="relative">
                    <Avatar member={c.other} size="sm" />
                    {c.unread > 0 && <span className="absolute -right-1 -top-1 h-4 min-w-4 rounded-full bg-gold px-1 text-[9px] font-bold text-ink-950">{c.unread}</span>}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-medium text-cream">{c.other.name}</p>
                    <p className="truncate text-[11px] text-mist">{c.last ? c.last.text : 'Say hello!'}</p>
                  </div>
                  {c.last && <span className="shrink-0 text-[9px] text-mist/50">{timeAgo(c.last.createdAt)}</span>}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Chat pane */}
        <div className={cn('flex min-w-0 flex-1 flex-col', !active && 'hidden sm:flex')}>
          {!active || !other ? (
            <div className="flex h-full items-center justify-center text-sm text-mist">Select a conversation</div>
          ) : (
            <>
              <div className="flex items-center gap-3 border-b border-white/[0.06] px-4 py-3">
                <Avatar member={other} size="sm" />
                <div>
                  <p className="text-sm font-medium text-cream">{other.name}</p>
                  <p className="text-[11px] text-mist">{other.title}</p>
                </div>
              </div>
              <div className="flex-1 space-y-3 overflow-y-auto p-4">
                {active.messages.length === 0 && (
                  <p className="py-10 text-center text-xs text-mist">No messages yet — say hello to {other.name.split(' ')[0]}.</p>
                )}
                {active.messages.map((m) => {
                  const mine = m.senderId === me.id
                  return (
                    <div key={m.id} className={cn('flex', mine ? 'justify-end' : 'justify-start')}>
                      <div className={cn('max-w-[75%] rounded-2xl px-3.5 py-2 text-xs leading-relaxed', mine ? 'bg-gold/15 text-cream' : 'bg-white/[0.05] text-cream/90')}>
                        <p className="whitespace-pre-wrap">{m.text}</p>
                        <p className={cn('mt-1 text-[9px]', mine ? 'text-gold-light/60' : 'text-mist/50')}>{timeAgo(m.createdAt)}{mine && (m.read ? ' · read' : '')}</p>
                      </div>
                    </div>
                  )
                })}
                <div ref={bottomRef} />
              </div>
              <form
                className="flex items-center gap-2 border-t border-white/[0.06] p-3"
                onSubmit={(e) => { e.preventDefault(); send() }}
              >
                <input
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder={`Message ${other.name.split(' ')[0]}…`}
                  className="input flex-1 !py-2.5 text-xs"
                  maxLength={2000}
                />
                <button type="submit" disabled={!draft.trim()} className="btn-gold !h-9 !w-9 !rounded-xl !p-0" aria-label="Send message">
                  <Send size={15} />
                </button>
              </form>
            </>
          )}
        </div>
      </div>
      {ToastEl}
    </div>
  )
}
