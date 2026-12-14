import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowRight, Award, BookOpen, CalendarCheck, ChevronDown, Coins, GraduationCap,
  Handshake, LayoutDashboard, MessagesSquare, Sparkles, Star, TrendingUp, Users, Wallet,
} from 'lucide-react'
import { useSkillSwap } from '../store/SkillSwapContext'
import { Hero3D } from '../components/Hero3D'
import { SkillCard } from '../components/SkillCard'
import { BookingModal } from '../components/BookingModal'
import { ImageReveal, ImageSwap } from '../components/ImageReveal'
import ThemeToggle from '../components/ThemeToggle'
import { CATEGORIES } from '../lib/utils'
import type { Offer } from '../types'

const U = (id: string, w = 1200) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`
const IMG = {
  campusA: U('photo-1522202176988-66273c2fd55f', 1600),
  campusB: U('photo-1523240795612-9a054b0db644', 1600),
  learnA: U('photo-1516321318423-f06f85e504b3'),
  learnB: U('photo-1503676260728-1c00da094a0b'),
  teachA: U('photo-1524178232363-1fb2b075b655'),
  teachB: U('photo-1546410531-bb4caa6b424d'),
  cat: {
    Programming: [U('photo-1461749280684-dccba630e2f6', 800), U('photo-1555066931-4365d14bab8c', 800)],
    Design: [U('photo-1561070791-2526d30994b5', 800), U('photo-1561070791-36c11767b26a', 800)],
    'Data & AI': [U('photo-1551288049-bebda4e38f71', 800), U('photo-1518186285589-2f7649de83e0', 800)],
    Business: [U('photo-1552664730-d307ca884978', 800), U('photo-1542744173-8e7e53415bb0', 800)],
    Languages: [U('photo-1456513080510-7bf3a84b82f8', 800), U('photo-1546410531-bb4caa6b424d', 800)],
    'Creative Arts': [U('photo-1513364776144-60967b0f800f', 800), U('photo-1460661419201-fd4cecdf8a8b', 800)],
  } as Record<string, [string, string]>,
}
const HOW_IMGS: [string, string][] = [
  [IMG.learnA, IMG.learnB], [IMG.cat.Programming[0], IMG.cat.Programming[1]],
  [IMG.cat['Data & AI'][0], IMG.cat['Data & AI'][1]], [IMG.teachA, IMG.teachB],
]

const fadeUp = {
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-80px' },
  transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] as const },
}

export default function Landing() {
  const { state } = useSkillSwap()
  const [scrolled, setScrolled] = useState(false)
  const [bookOffer, setBookOffer] = useState<Offer | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const featured = useMemo(() => state.offers.slice(0, 6), [state.offers])

  return (
    <div className="min-h-screen overflow-x-clip">
      {/* ------------------------------ NAV ------------------------------ */}
      <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${scrolled ? 'glass-strong shadow-card' : 'bg-transparent'}`}>
        <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 lg:px-8">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-gold-light to-gold-deep text-ink-950 shadow-gold">
              <Handshake size={18} strokeWidth={2.2} />
            </span>
            <span className="font-display text-xl font-semibold tracking-wide text-cream">
              Skill<span className="text-gold-gradient">Swap</span>
            </span>
          </Link>

          <div className="hidden items-center gap-7 text-sm text-mist md:flex">
            {[
              ['Home', '/'],
              ['Explore Skills', '/app/marketplace'],
              ['How It Works', '/#how'],
              ['Features', '/#features'],
              ['About', '/#about'],
            ].map(([label, href]) => (
              <a key={label} href={href} className="transition hover:text-gold-light">{label}</a>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Link to="/auth" className="hidden text-xs text-mist transition hover:text-gold-light sm:inline-flex">Sign in</Link>
            <Link to="/app" className="btn-gold hidden !px-5 !py-2 text-xs sm:inline-flex">Evaluator Demo Access</Link>
            <button
              className="rounded-lg p-2 text-mist md:hidden"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Menu"
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                {menuOpen ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h10" />}
              </svg>
            </button>
          </div>
        </nav>
        {menuOpen && (
          <div className="glass-strong border-t border-white/5 px-5 py-4 md:hidden">
            {[
              ['Home', '/'], ['Explore Skills', '/app/marketplace'], ['How It Works', '/#how'],
              ['Features', '/#features'], ['About', '/#about'],
            ].map(([label, href]) => (
              <a key={label} href={href} onClick={() => setMenuOpen(false)} className="block py-2.5 text-sm text-mist hover:text-gold-light">{label}</a>
            ))}
            <Link to="/auth" onClick={() => setMenuOpen(false)} className="block py-2 text-sm text-mist hover:text-cream">Sign in</Link>
            <Link to="/app" onClick={() => setMenuOpen(false)} className="btn-gold mt-2 w-full !py-2 text-xs">Evaluator Demo Access</Link>
          </div>
        )}
      </header>

      {/* ------------------------------ HERO ------------------------------ */}
      <section className="relative flex min-h-screen items-center overflow-hidden pt-16">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute left-1/2 top-1/2 h-[80vmin] w-[80vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold/[0.05] blur-[120px]" />
        </div>
        <div className="relative mx-auto grid w-full max-w-7xl gap-10 px-5 pb-20 pt-10 lg:grid-cols-2 lg:items-center lg:px-8 lg:pt-0">
          <div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
              className="chip mb-6 !border-gold/40 !bg-gold/[0.07] !py-1.5 !text-gold-light"
            >
              <Sparkles size={12} /> THE FUTURE OF PEER LEARNING
            </motion.div>
            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.1 }}
              className="font-display text-5xl font-semibold leading-[1.08] tracking-tight text-cream sm:text-6xl lg:text-7xl"
            >
              Your Skills Are <span className="text-gold-gradient italic">Your Currency.</span>
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="mt-6 max-w-lg text-base leading-relaxed text-mist sm:text-lg"
            >
              SkillSwap is a peer-to-peer skill exchange where students teach one another and
              trade <span className="text-gold-light">time credits</span> instead of money.
              Teach what you know, learn what you love — all within your campus.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.3 }}
              className="mt-9 flex flex-wrap items-center gap-4"
            >
              <Link to="/app/marketplace" className="btn-gold">
                Explore Skills <ArrowRight size={16} />
              </Link>
              <Link to="/app/mentor" className="btn-ghost">
                <GraduationCap size={16} /> Start Teaching
              </Link>
            </motion.div>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7, duration: 0.8 }}
              className="mt-8 flex items-center gap-3 text-xs text-mist/80"
            >
              <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/30 bg-gold/[0.06] px-3 py-1.5 text-gold-light">
                <Award size={12} /> ENROLLMENT NO. 2601040025
              </span>
              <span>Built by a student, for students.</span>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 0.25 }}
            className="relative h-[380px] sm:h-[480px] lg:h-[620px]"
          >
            <Hero3D className="h-full w-full" />
            <div className="pointer-events-none absolute bottom-4 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2 rounded-full border border-white/10 bg-ink-900/70 px-4 py-1.5 text-[11px] text-mist backdrop-blur">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-gold" />
              Live 3D · drag-free cinematic render
            </div>
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.9 }}
              className="absolute -bottom-8 right-0 hidden w-56 xl:block"
            >
              <ImageReveal a={IMG.campusA} b={IMG.campusB} alt="Students swapping skills" className="h-36 w-full shadow-card" />
              <p className="mt-2 text-center text-[10px] uppercase tracking-widest text-mist/60">Move your cursor — campus life, revealed</p>
            </motion.div>
          </motion.div>
        </div>

        <motion.a
          href="#stats"
          className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-1 text-mist/60 transition hover:text-gold-light md:flex"
          animate={{ y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
          aria-label="Scroll down"
        >
          <span className="text-[10px] uppercase tracking-[0.2em]">Scroll</span>
          <ChevronDown size={16} />
        </motion.a>
      </section>

      {/* --------------------- INTERACTIVE REVEAL BANNER --------------------- */}
      <section className="relative py-14">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <motion.div {...fadeUp} className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="chip mb-3">CAMPUS IN ACTION</p>
              <h2 className="font-display text-2xl font-semibold text-cream sm:text-3xl">
                Hover to <span className="text-gold-gradient">reveal</span> the swap
              </h2>
            </div>
            <p className="text-xs text-mist/70">Move your cursor across the image — tap on mobile.</p>
          </motion.div>
          <motion.div {...fadeUp} transition={{ ...fadeUp.transition, delay: 0.1 }}>
            <ImageReveal a={IMG.campusA} b={IMG.campusB} alt="Students learning together on campus" className="h-[300px] sm:h-[420px] lg:h-[480px]" />
          </motion.div>
        </div>
      </section>

      {/* ------------------------------ STATS ------------------------------ */}
      <section id="stats" className="relative py-20">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <motion.div {...fadeUp} className="mb-10 text-center">
            <p className="chip mx-auto mb-3">ILLUSTRATIVE DEMO DATA</p>
            <h2 className="font-display text-3xl font-semibold text-cream sm:text-4xl">
              A campus economy in <span className="text-gold-gradient">full swing</span>
            </h2>
          </motion.div>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[
              { icon: Users, value: '2,400+', label: 'Students on campus' },
              { icon: BookOpen, value: '380+', label: 'Skills shared' },
              { icon: CalendarCheck, value: '1,150+', label: 'Sessions completed' },
              { icon: Coins, value: '9,800+', label: 'Credits exchanged' },
            ].map((s, i) => (
              <motion.div
                key={s.label}
                {...fadeUp}
                transition={{ ...fadeUp.transition, delay: i * 0.08 }}
                className="card p-6 text-center"
              >
                <s.icon size={22} className="mx-auto mb-3 text-gold" />
                <p className="font-display text-3xl font-semibold text-gold-gradient">{s.value}</p>
                <p className="mt-1 text-xs text-mist">{s.label}</p>
              </motion.div>
            ))}
          </div>
          <p className="mt-4 text-center text-[11px] text-mist/50">* Sample figures for demonstration — not live platform analytics.</p>
        </div>
      </section>

      <div className="divider-gold mx-auto max-w-4xl" />

      {/* --------------------------- HOW IT WORKS --------------------------- */}
      <section id="how" className="py-24">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <motion.div {...fadeUp} className="mb-14 max-w-2xl">
            <p className="chip mb-3">HOW IT WORKS</p>
            <h2 className="font-display text-3xl font-semibold text-cream sm:text-4xl">
              Four steps. <span className="text-gold-gradient">Zero money.</span>
            </h2>
            <p className="mt-4 text-mist">A simple credit economy that turns knowledge into currency.</p>
          </motion.div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: Sparkles, step: '01', title: 'Discover Skills', text: 'Browse offers from fellow students — code, design, languages, business and more.' },
              { icon: CalendarCheck, step: '02', title: 'Book Sessions', text: 'Pick a slot that fits your week and reserve it instantly with credits.' },
              { icon: Coins, step: '03', title: 'Exchange Credits', text: 'Credits move only when sessions complete — fair for both sides, always.' },
              { icon: TrendingUp, step: '04', title: 'Grow Together', text: 'Teach to earn, learn to spend, and build a network that lasts beyond college.' },
            ].map((s, i) => (
              <motion.div key={s.title} {...fadeUp} transition={{ ...fadeUp.transition, delay: i * 0.1 }} className="card group relative overflow-hidden p-6">
                <span className="absolute right-5 top-4 font-display text-5xl font-semibold text-white/[0.04] transition group-hover:text-gold/10">{s.step}</span>
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl border border-gold/25 bg-gold/10 text-gold">
                  <s.icon size={20} />
                </div>
                <h3 className="font-display text-lg font-semibold text-cream">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-mist">{s.text}</p>
                <div className="relative mt-4 h-24 overflow-hidden rounded-lg border border-white/5">
                  <img src={HOW_IMGS[i][0]} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-all duration-700 group-hover:scale-110 group-hover:opacity-0" />
                  <img src={HOW_IMGS[i][1]} alt="" loading="lazy" className="absolute inset-0 h-full w-full scale-105 object-cover opacity-0 transition-all duration-700 group-hover:scale-100 group-hover:opacity-100" />
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* --------------------------- FEATURED SKILLS --------------------------- */}
      <section className="relative py-24">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-gold/[0.03] to-transparent" />
        <div className="relative mx-auto max-w-7xl px-5 lg:px-8">
          <motion.div {...fadeUp} className="mb-12 flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-xl">
              <p className="chip mb-3">FEATURED SKILLS</p>
              <h2 className="font-display text-3xl font-semibold text-cream sm:text-4xl">
                Learn from people <span className="text-gold-gradient">one hall away</span>
              </h2>
            </div>
            <Link to="/app/marketplace" className="btn-ghost !py-2 text-xs">
              View all skills <ArrowRight size={14} />
            </Link>
          </motion.div>
          <div className="mb-8 grid grid-cols-3 gap-3 sm:grid-cols-6">
            {CATEGORIES.map((c) => {
              const [a, b] = IMG.cat[c] ?? [IMG.campusA, IMG.campusB]
              return (
                <Link key={c} to="/app/marketplace" className="card group overflow-hidden !p-0">
                  <ImageSwap a={a} b={b} alt={c} className="h-20 sm:h-24" imgClassName="transition-transform duration-700 group-hover:scale-110" />
                  <p className="px-3 py-2.5 text-center text-[11px] font-medium text-cream/90 transition group-hover:text-gold-light">{c}</p>
                </Link>
              )
            })}
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((o, i) => (
              <motion.div key={o.id} {...fadeUp} transition={{ ...fadeUp.transition, delay: i * 0.06 }}>
                <SkillCard offer={o} onBook={setBookOffer} />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------ WHY ------------------------------ */}
      <section id="features" className="py-24">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <motion.div {...fadeUp} className="mb-14 text-center">
            <p className="chip mx-auto mb-3">WHY SKILLSWAP</p>
            <h2 className="font-display text-3xl font-semibold text-cream sm:text-4xl">
              Learning that <span className="text-gold-gradient">gives back</span>
            </h2>
          </motion.div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: Wallet, title: 'Learn without money', text: 'Spend credits you earned by teaching — never cash.' },
              { icon: MessagesSquare, title: 'Share your knowledge', text: 'Turn what you already know into credits and confidence.' },
              { icon: Users, title: 'Build connections', text: 'Every session is a new friendship, collaborator or co-founder.' },
              { icon: Award, title: 'Grow your skills', text: 'Ratings and completed sessions build your mentor reputation.' },
            ].map((f, i) => (
              <motion.div key={f.title} {...fadeUp} transition={{ ...fadeUp.transition, delay: i * 0.08 }} className="card p-6 text-center">
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-gold/10 text-gold ring-1 ring-gold/25">
                  <f.icon size={22} />
                </div>
                <h3 className="font-display text-lg font-semibold text-cream">{f.title}</h3>
                <p className="mt-2 text-sm text-mist">{f.text}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------------------- TESTIMONIALS ---------------------------- */}
      <section className="relative py-24">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <motion.div {...fadeUp} className="mb-12 text-center">
            <p className="chip mx-auto mb-3">STUDENT STORIES</p>
            <h2 className="font-display text-3xl font-semibold text-cream sm:text-4xl">
              Loved by <span className="text-gold-gradient">campus learners</span>
            </h2>
            <p className="mt-3 text-xs text-mist/60">Fictional demo testimonials shown for illustration.</p>
          </motion.div>
          <div className="grid gap-5 md:grid-cols-3">
            {[
              { name: 'Ananya Iyer', role: 'CSE · 3rd Year', text: 'I learned Figma from a senior and paid for it with Python sessions I was already giving. Felt like a real economy — because it was.', rating: 5 },
              { name: 'Dev Patel', role: 'ECE · 2nd Year', text: 'The credit system is genius. I taught guitar, earned credits, then used them to learn SQL for my internship prep.', rating: 5 },
              { name: 'Sara Khan', role: 'Mech · 4th Year', text: 'As a mentor, watching credits land in my wallet after each completed session was the most satisfying thing this semester.', rating: 4 },
            ].map((t, i) => (
              <motion.figure key={t.name} {...fadeUp} transition={{ ...fadeUp.transition, delay: i * 0.1 }} className="card flex flex-col p-6">
                <div className="mb-4 flex gap-0.5">
                  {Array.from({ length: 5 }).map((_, s) => (
                    <Star key={s} size={14} className={s < t.rating ? 'fill-gold text-gold' : 'text-white/15'} />
                  ))}
                </div>
                <blockquote className="flex-1 text-sm leading-relaxed text-cream/85">“{t.text}”</blockquote>
                <figcaption className="mt-5 border-t border-white/5 pt-4">
                  <p className="text-sm font-medium text-cream">{t.name}</p>
                  <p className="text-xs text-mist">{t.role}</p>
                </figcaption>
              </motion.figure>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------ CTA ------------------------------ */}
      <section id="about" className="relative overflow-hidden py-28">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute left-1/2 top-1/2 h-[500px] w-[700px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold/[0.07] blur-[110px]" />
        </div>
        <motion.div {...fadeUp} className="relative mx-auto mb-10 max-w-5xl px-5 lg:px-8">
          <ImageReveal a={IMG.campusB} b={IMG.campusA} alt="Graduation — skills exchanged" className="h-[280px] sm:h-[360px]" />
        </motion.div>
        <motion.div {...fadeUp} className="relative mx-auto max-w-3xl px-5 text-center lg:px-8">
          <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-gold/10 text-gold ring-1 ring-gold/30">
            <LayoutDashboard size={24} />
          </div>
          <h2 className="font-display text-4xl font-semibold text-cream sm:text-5xl">
            Ready to <span className="text-gold-gradient">swap skills?</span>
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-mist">
            Jump into the demo dashboard — switch between students, book sessions, manage your
            credit wallet and run your own mentor desk. No sign-up required.
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-4">
            <Link to="/app" className="btn-gold">Open the App <ArrowRight size={16} /></Link>
            <Link to="/app/mentor" className="btn-ghost">Become a Mentor</Link>
          </div>
          <p className="mt-8 text-[11px] text-mist/50">
            Demo build · ENROLLMENT NO. 2601040025 · All members, offers and transactions are fictional sample data.
          </p>
        </motion.div>
      </section>

      {/* ------------------------------ FOOTER ------------------------------ */}
      <footer className="border-t border-white/[0.06] bg-ink-900/60">
        <div className="mx-auto max-w-7xl px-5 py-14 lg:px-8">
          <div className="grid gap-10 md:grid-cols-4">
            <div className="md:col-span-2">
              <Link to="/" className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-gold-light to-gold-deep text-ink-950">
                  <Handshake size={18} strokeWidth={2.2} />
                </span>
                <span className="font-display text-xl font-semibold text-cream">
                  Skill<span className="text-gold-gradient">Swap</span>
                </span>
              </Link>
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-mist">
                Share Your Skills. Learn Without Limits. A peer-to-peer credit exchange built for
                students, by students.
              </p>
              <span className="chip mt-5 !border-gold/40 !text-gold-light">
                <Award size={12} /> ENROLLMENT NO. 2601040025
              </span>
            </div>
            <div>
              <h4 className="mb-4 text-xs font-semibold uppercase tracking-wider text-mist">Platform</h4>
              <ul className="space-y-2.5 text-sm text-mist">
                <li><Link to="/app/marketplace" className="transition hover:text-gold-light">Explore Skills</Link></li>
                <li><Link to="/app" className="transition hover:text-gold-light">Dashboard</Link></li>
                <li><Link to="/app/mentor" className="transition hover:text-gold-light">Mentor Desk</Link></li>
                <li><Link to="/app/wallet" className="transition hover:text-gold-light">Credit Wallet</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="mb-4 text-xs font-semibold uppercase tracking-wider text-mist">About</h4>
              <ul className="space-y-2.5 text-sm text-mist">
                <li><a href="#how" className="transition hover:text-gold-light">How It Works</a></li>
                <li><a href="#features" className="transition hover:text-gold-light">Features</a></li>
                <li><a href="#about" className="transition hover:text-gold-light">About the Demo</a></li>
                <li><span className="text-mist/60">contact@skillswap.demo</span></li>
              </ul>
            </div>
          </div>
          <div className="divider-gold my-10" />
          <div className="flex flex-col items-center justify-between gap-3 text-xs text-mist/60 sm:flex-row">
            <p>© {new Date().getFullYear()} SkillSwap. All rights reserved. Demo project.</p>
            <p>Share Your Skills. Learn Without Limits.</p>
          </div>
        </div>
      </footer>

      <BookingModal offer={bookOffer} onClose={() => setBookOffer(null)} />
    </div>
  )
}

