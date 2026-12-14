import { useState } from 'react'
import { EyeOff, Heart, ShieldAlert } from 'lucide-react'
import { useSkillSwap } from '../../store/SkillSwapContext'
import { Avatar } from '../../components/ui'
import { PageHeader, useToast, act } from './common'
import { cn, timeAgo } from '../../lib/utils'
import type { ActivityPost } from '../../types'

const TAGS = ['win', 'question', 'session', 'resource', 'general'] as const

export default function Community() {
  const { state, memberById, visiblePosts, createPost, toggleLike, moderatePost } = useSkillSwap()
  const me = memberById(state.currentMemberId)!
  const posts = visiblePosts()
  const allPosts = [...state.posts].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))
  const { setToast, ToastEl } = useToast()
  const [text, setText] = useState('')
  const [tag, setTag] = useState<string>('general')

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    act(createPost(me.id, text, tag), 'Posted to the community!', setToast)
    setText('')
  }

  return (
    <div>
      <PageHeader eyebrow="Community" title="Activity Feed" subtitle="What your campus learners are up to." />

      {/* Composer */}
      <form onSubmit={submit} className="card mb-6 p-4">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={2}
          maxLength={500}
          placeholder="Share a win, ask a question, announce a session…"
          className="input resize-none"
        />
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-1">
            {TAGS.map((t) => (
              <button type="button" key={t} onClick={() => setTag(t)} className={cn('chip capitalize transition', tag === t && '!border-gold/50 !text-gold-light')}>{t}</button>
            ))}
          </div>
          <button className="btn-gold !px-4 !py-2 text-xs" disabled={!text.trim()}>Post</button>
        </div>
      </form>

      {/* Feed */}
      <div className="space-y-4">
        {posts.length === 0 && <div className="card py-12 text-center text-sm text-mist">No posts yet — be the first.</div>}
        {posts.map((p) => (
          <PostCard key={p.id} post={p} me={me.id} onLike={(id) => act(toggleLike(id, me.id), '', setToast)} onModerate={(id, h) => act(moderatePost(id, h), h ? 'Post hidden by moderation.' : 'Post restored.', setToast)} />
        ))}
      </div>

      {/* Moderation queue */}
      {allPosts.some((p) => p.hidden) && (
        <section className="card mt-8 p-5">
          <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-cream"><ShieldAlert size={15} className="text-gold" /> Moderation Queue</h3>
          <div className="space-y-2">
            {allPosts.filter((p) => p.hidden).map((p) => (
              <div key={p.id} className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.05] bg-white/[0.02] p-3">
                <p className="truncate text-xs text-mist">{p.text}</p>
                <button onClick={() => act(moderatePost(p.id, false), 'Post restored.', setToast)} className="shrink-0 text-xs text-emerald-300 hover:underline">Restore</button>
              </div>
            ))}
          </div>
        </section>
      )}
      {ToastEl}
    </div>
  )
}

function PostCard({ post: p, me, onLike, onModerate }: { post: ActivityPost; me: string; onLike: (id: string) => void; onModerate: (id: string, h: boolean) => void }) {
  const { memberById } = useSkillSwap()
  const author = memberById(p.memberId)
  const liked = p.likes.includes(me)
  return (
    <article className="card p-4">
      <div className="flex items-start gap-3">
        <Avatar member={author} size="sm" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-xs font-semibold text-cream">{author?.name}</p>
            {p.tag && <span className="chip !px-2 !py-0 !text-[10px] !text-gold-light">{p.tag}</span>}
            <span className="text-[10px] text-mist/60">{timeAgo(p.createdAt)}</span>
          </div>
          <p className="mt-1.5 text-sm leading-relaxed text-cream/90">{p.text}</p>
          <div className="mt-3 flex items-center gap-3">
            <button onClick={() => onLike(p.id)} className={cn('flex items-center gap-1.5 text-xs transition', liked ? 'text-red-300' : 'text-mist hover:text-red-300')}>
              <Heart size={14} className={cn(liked && 'fill-red-300')} /> {p.likes.length || ''}
            </button>
            {p.memberId === me && (
              <button onClick={() => onModerate(p.id, true)} className="flex items-center gap-1 text-[11px] text-mist/60 transition hover:text-red-300">
                <EyeOff size={12} /> Hide
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  )
}
