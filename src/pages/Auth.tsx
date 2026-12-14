import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Mail, ShieldCheck, Sparkles } from 'lucide-react'
import { useSkillSwap } from '../store/SkillSwapContext'

export default function Auth() {
  const navigate = useNavigate()
  const { state, memberById, sendOtp, verifyOtp, register } = useSkillSwap()
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [step, setStep] = useState<'form' | 'otp'>('form')
  const [email, setEmail] = useState('')
  const [name, setName] = useState('')
  const [college, setCollege] = useState('')
  const [otp, setOtp] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const send = async (e: React.FormEvent) => {
    e.preventDefault(); setError(null)
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { setError('Enter a valid email address.'); return }
    if (mode === 'register' && (!name.trim() || !college.trim())) { setError('Name and college are required.'); return }
    setBusy(true)
    const r = await sendOtp(email)
    setBusy(false)
    if (!r.ok) { setError(r.error); return }
    setStep('otp')
  }

  const verify = async (e: React.FormEvent) => {
    e.preventDefault(); setError(null); setBusy(true)
    const r = await verifyOtp(email, otp)
    setBusy(false)
    if (!r.ok) { setError(r.error); return }
    if (mode === 'register') {
      const id = await register(email, name, college)
      navigate(`/app/welcome/${id}`)
    } else {
      navigate('/app')
    }
  }

  const demoMember = memberById(state.currentMemberId)

  return (
    <div className="flex min-h-screen items-center justify-center bg-ink-950 px-4 py-12">
      <div className="w-full max-w-md">
        <Link to="/" className="mb-8 flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-gold-soft to-gold text-ink-950"><Sparkles size={16} /></span>
          <span className="font-display text-xl font-bold tracking-tight text-cream">Skill<span className="text-gold-light">Swap</span></span>
        </Link>

        <div className="card p-7">
          <h1 className="font-display text-2xl font-bold text-cream">{mode === 'login' ? 'Welcome back' : 'Create account'}</h1>
          <p className="mt-1 text-xs text-mist">{mode === 'login' ? 'Sign in with your college email.' : 'Join the peer learning network.'}</p>

          {step === 'form' ? (
            <form onSubmit={send} className="mt-6 space-y-4">
              {mode === 'register' && (
                <>
                  <div><label className="label">Full name *</label><input required className="input" value={name} onChange={(e) => setName(e.target.value)} /></div>
                  <div><label className="label">College *</label><input required className="input" value={college} onChange={(e) => setCollege(e.target.value)} placeholder="e.g. VIT Bhopal University" /></div>
                </>
              )}
              <div>
                <label className="label">College email *</label>
                <input required type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@college.edu" />
              </div>
              {error && <p className="text-xs text-red-300">{error}</p>}
              <button disabled={busy} className="btn-gold w-full">{busy ? 'Sending…' : 'Send OTP'}</button>
              <button type="button" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(null) }} className="w-full text-center text-xs text-mist hover:text-gold-light">
                {mode === 'login' ? "New here? Create an account" : 'Have an account? Sign in'}
              </button>
            </form>
          ) : (
            <form onSubmit={verify} className="mt-6 space-y-4">
              <div className="flex items-center gap-2 rounded-xl border border-gold/25 bg-gold/[0.07] px-3 py-2.5 text-xs text-gold-light">
                <ShieldCheck size={14} /> OTP sent to {email} — demo code shown below
              </div>
              <div>
                <label className="label">6-digit OTP *</label>
                <input required inputMode="numeric" maxLength={6} className="input text-center font-mono text-lg tracking-[0.5em]" value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))} placeholder="••••••" />
              </div>
              {error && <p className="text-xs text-red-300">{error}</p>}
              <button disabled={busy || otp.length !== 6} className="btn-gold w-full">{busy ? 'Verifying…' : 'Verify & Continue'}</button>
              <button type="button" onClick={() => { setStep('form'); setOtp(''); setError(null) }} className="w-full text-center text-xs text-mist hover:text-gold-light">← Change email</button>
            </form>
          )}
        </div>

        <div className="card mt-4 p-4 text-center">
          <p className="text-[11px] text-mist">Evaluator demo access — instant sign-in, no OTP required:</p>
          <Link to={`/app?as=${demoMember?.id ?? ''}`} className="mt-1.5 inline-flex items-center gap-1.5 text-xs text-gold-light hover:underline">
            <Mail size={12} /> Continue as {demoMember?.name} →
          </Link>
          <p className="mt-2 text-[10px] text-mist/50">Auth uses localStorage (demo-grade). Production would use Supabase/Firebase OTP.</p>
        </div>
        <Link to="/" className="mt-4 flex items-center justify-center gap-1 text-xs text-mist hover:text-cream"><ArrowLeft size={12} /> Back to site</Link>
      </div>
    </div>
  )
}
