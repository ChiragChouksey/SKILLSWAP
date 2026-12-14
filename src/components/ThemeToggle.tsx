import { useEffect, useState } from 'react'
import { Moon, Sun } from 'lucide-react'
import { cn } from '../lib/utils'

export function useTheme() {
  const [light, setLight] = useState(() => document.documentElement.classList.contains('light'))
  useEffect(() => {
    document.documentElement.classList.toggle('light', light)
    try { localStorage.setItem('ss-theme', light ? 'light' : 'dark') } catch { /* noop */ }
  }, [light])
  return [light, setLight] as const
}

export default function ThemeToggle({ className }: { className?: string }) {
  const [light, setLight] = useTheme()
  return (
    <button
      onClick={() => setLight(!light)}
      aria-label={light ? 'Switch to dark mode' : 'Switch to light mode'}
      title={light ? 'Dark mode' : 'Light mode'}
      className={cn('flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-mist transition hover:border-gold/40 hover:text-gold-light', className)}
    >
      {light ? <Moon size={16} /> : <Sun size={16} />}
    </button>
  )
}
