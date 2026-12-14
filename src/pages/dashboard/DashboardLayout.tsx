import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Bell, BookOpen, CalendarDays, Coins, FileText, GraduationCap, Handshake,
  LayoutDashboard, Map as MapIcon, Menu, MessageSquare, RotateCcw, Search,
  Sparkles, Store, Trophy, Users, Wallet as WalletIcon, X,
} from 'lucide-react'
import { useSkillSwap } from '../../store/SkillSwapContext'
import { Avatar } from '../../components/ui'
import { AIAssistant } from '../../components/AIAssistant'
import ThemeToggle from '../../components/ThemeToggle'
import { cn, timeAgo } from '../../lib/utils'

const NAV_SECTIONS: { title: string; items: { to: string; label: string; icon: any; end?: boolean; badge?: string }[] }[] = [
  { title: 'Learn & Swap', items: [
    { to: '/app', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/app/marketplace', label: 'Marketplace', icon: Store },
    { to: '/app/matches', label: 'Smart Matches', icon: Users, badge: 'AI' },
    { to: '/app/messages', label: 'Messages', icon: MessageSquare },
    { to: '/app/sessions', label: 'My Sessions', icon: BookOpen },
  ]},
  { title: 'Grow', items: [
    { to: '/app/progress', label: 'Learning Progress', icon: Sparkles },
    { to: '/app/roadmaps', label: 'Roadmaps', icon: MapIcon },
    { to: '/app/leaderboard', label: 'Leaderboard', icon: Trophy },
    { to: '/app/profile', label: 'My Profile', icon: Users },
  ]},
  { title: 'Community', items: [
    { to: '/app/community', label: 'Activity Feed', icon: MessageSquare },
    { to: '/app/circles', label: 'Circles', icon: Users },
    { to: '/app/groups', label: 'Study Groups', icon: Users },
    { to: '/app/resources', label: 'Resources', icon: FileText },
    { to: '/app/events', label: 'Events', icon: CalendarDays },
  ]},
  { title: 'Tools', items: [
    { to: '/app/wallet', label: 'Wallet', icon: WalletIcon },
    { to: '/app/mentor', label: 'Mentor Desk', icon: GraduationCap },
    { to: '/app/discover', label: 'Global Search', icon: Search },
  ]},
]

export default function DashboardLayout() {
  const { state, balanceOf, readNotifications } = useSkillSwap()
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [bellOpen, setBellOpen] = useState(false)
  const bellRef = useRef<HTMLDivElement>(null)

  const myNotifications = state.notifications.filter((n) => n.memberId === state.currentMemberId)
  const unread = myNotifications.filter((n) => !n.read).length

  useEffect(() => {
    setMobileOpen(false)
  }, [location.pathname])

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (bellRef.current && !bellRef.current.contains(e.target as Node)) setBellOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [])

  const sidebar = (
    <div className="flex h-full flex-col">
      <Link to="/" className="flex items-center gap-2.5 px-5 pb-6 pt-5">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-gold-light to-gold-deep text-ink-950">
          <Handshake size={18} strokeWidth={2.2} />
        </span>
        <div>
          <p className="font-display text-lg font-semibold leading-none text-cream">SkillSwap</p>
          <p className="mt-0.5 text-[10px] uppercase tracking-widest text-mist">Campus Exchange</p>
        </div>
      </Link>

      <nav className="flex-1 space-y-4 overflow-y-auto px-3 pb-4">
        {NAV_SECTIONS.map((sec) => (
          <div key={sec.title}>
            <p className="px-3.5 pb-1 text-[9px] font-semibold uppercase tracking-[0.18em] text-mist/50">{sec.title}</p>
            <div className="space-y-0.5">
              {sec.items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    cn(
                      'group flex items-center gap-3 rounded-xl px-3.5 py-2 text-[13px] transition-all',
                      isActive
                        ? 'border border-gold/25 bg-gold/[0.08] text-gold-light shadow-[inset_0_0_20px_rgba(214,181,109,0.05)]'
                        : 'text-mist hover:bg-white/[0.04] hover:text-cream',
                    )
                  }
                >
                  <item.icon size={16} className="shrink-0" />
                  <span className="flex-1 truncate">{item.label}</span>
                  {item.badge && <span className="rounded bg-gold/15 px-1.5 py-0.5 text-[9px] font-bold text-gold-light">{item.badge}</span>}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-white/[0.06] p-4">
        <Link to="/" className="flex items-center gap-2 text-xs text-mist transition hover:text-gold-light">
          ← Back to site
        </Link>
        <p className="mt-3 text-center text-[10px] text-mist/50">ENROLLMENT NO. 2601040025</p>
      </div>
    </div>
  )

  return (
    <div className="flex min-h-screen bg-ink-950">
      {/* Desktop sidebar */}
      <aside className="glass fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-white/[0.06] lg:block">
        {sidebar}
      </aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              className="glass-strong fixed inset-y-0 left-0 z-50 w-72 border-r border-white/[0.08] lg:hidden"
              initial={{ x: -300 }} animate={{ x: 0 }} exit={{ x: -300 }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
            >
              <button className="absolute right-3 top-5 rounded-lg p-1.5 text-mist" onClick={() => setMobileOpen(false)} aria-label="Close menu">
                <X size={18} />
              </button>
              {sidebar}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main */}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        {/* Topbar */}
        <header className="glass sticky top-0 z-30 border-b border-white/[0.06]">
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
            <div className="flex items-center gap-3">
              <button className="rounded-lg p-2 text-mist hover:bg-white/5 lg:hidden" onClick={() => setMobileOpen(true)} aria-label="Open menu">
                <Menu size={20} />
              </button>
              <MemberSwitcher />
            </div>
            <div className="flex items-center gap-2">
              <ThemeToggle className="hidden sm:flex" />
              <Link
                to="/app/wallet"
                className="chip hidden !border-gold/40 !bg-gold/[0.07] !text-gold-light transition hover:brightness-125 sm:inline-flex"
              >
                <Coins size={13} /> {balanceOf(state.currentMemberId)} credits
              </Link>
              <div className="relative" ref={bellRef}>
                <button
                  onClick={() => { setBellOpen(!bellOpen); if (!bellOpen) readNotifications(state.currentMemberId) }}
                  className="relative rounded-lg p-2 text-mist transition hover:bg-white/5 hover:text-cream"
                  aria-label="Notifications"
                >
                  <Bell size={18} />
                  {unread > 0 && (
                    <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-gold px-1 text-[9px] font-bold text-ink-950">
                      {unread}
                    </span>
                  )}
                </button>
                <AnimatePresence>
                  {bellOpen && (
                    <motion.div
                      className="glass-strong absolute right-0 top-11 w-80 overflow-hidden rounded-2xl shadow-card"
                      initial={{ opacity: 0, y: -6, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -6, scale: 0.98 }}
                    >
                      <p className="border-b border-white/5 px-4 py-3 text-xs font-semibold uppercase tracking-wider text-mist">Notifications</p>
                      <div className="max-h-80 overflow-y-auto">
                        {myNotifications.length === 0 && <p className="px-4 py-6 text-center text-xs text-mist">All caught up.</p>}
                        {myNotifications.slice(0, 15).map((n) => (
                          <div key={n.id} className={cn('border-b border-white/[0.04] px-4 py-3 text-xs leading-relaxed', n.read ? 'text-mist' : 'text-cream')}>
                            <p>{n.text}</p>
                            <p className="mt-1 text-[10px] text-mist/60">{timeAgo(n.createdAt)}</p>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              <ResetButton />
            </div>
          </div>
          {/* Mobile member strip */}
          <div className="border-t border-white/[0.05] px-4 py-2 sm:hidden">
            <MemberChips compact />
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
          <Outlet />
        </main>
        <AIAssistant />
      </div>
    </div>
  )
}

function MemberChips({ compact = false }: { compact?: boolean }) {
  const { state, switchMember } = useSkillSwap()
  return (
    <div className={cn('flex gap-1.5 overflow-x-auto pb-1', compact && 'flex-nowrap')}>
      {state.members.map((m) => (
        <button
          key={m.id}
          onClick={() => switchMember(m.id)}
          className={cn(
            'flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] transition',
            state.currentMemberId === m.id
              ? 'border-gold/50 bg-gold/15 text-gold-light'
              : 'border-white/10 text-mist hover:border-gold/30 hover:text-cream',
          )}
        >
          <Avatar member={m} size="sm" className="!h-5 !w-5 !text-[8px]" />
          {m.name.split(' ')[0]}
        </button>
      ))}
    </div>
  )
}

function MemberSwitcher() {
  const { state, switchMember, memberById } = useSkillSwap()
  const member = memberById(state.currentMemberId)!
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [])

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/[0.03] py-1.5 pl-1.5 pr-3 transition hover:border-gold/40"
      >
        <Avatar member={member} size="sm" />
        <span className="hidden text-left sm:block">
          <span className="block text-xs font-medium leading-tight text-cream">{member.name}</span>
          <span className="block text-[10px] leading-tight text-mist">Switch demo member</span>
        </span>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className={cn('text-mist transition-transform', open && 'rotate-180')}>
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            className="glass-strong absolute left-0 top-12 z-50 w-64 overflow-hidden rounded-2xl p-1.5 shadow-card"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
          >
            <p className="px-3 pb-1.5 pt-2 text-[10px] font-semibold uppercase tracking-widest text-mist">Demo Members</p>
            {state.members.map((m) => (
              <button
                key={m.id}
                onClick={() => { switchMember(m.id); setOpen(false) }}
                className={cn(
                  'flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition',
                  m.id === state.currentMemberId ? 'bg-gold/10' : 'hover:bg-white/[0.04]',
                )}
              >
                <Avatar member={m} size="sm" />
                <span className="min-w-0">
                  <span className="block truncate text-xs font-medium text-cream">{m.name}</span>
                  <span className="block truncate text-[10px] text-mist">{m.title}</span>
                </span>
                {m.id === state.currentMemberId && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-gold" />}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function ResetButton() {
  const { resetDemo } = useSkillSwap()
  const [confirming, setConfirming] = useState(false)
  useEffect(() => {
    if (!confirming) return
    const t = setTimeout(() => setConfirming(false), 3000)
    return () => clearTimeout(t)
  }, [confirming])
  return (
    <button
      onClick={() => (confirming ? (resetDemo(), setConfirming(false)) : setConfirming(true))}
      title="Reset demo data"
      className={cn(
        'flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs transition',
        confirming ? 'bg-red-400/15 text-red-300' : 'text-mist hover:bg-white/5 hover:text-cream',
      )}
    >
      <RotateCcw size={14} />
      <span className="hidden sm:inline">{confirming ? 'Confirm reset?' : 'Reset'}</span>
    </button>
  )
}
