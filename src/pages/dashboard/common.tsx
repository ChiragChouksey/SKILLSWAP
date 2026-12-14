import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'

export function PageHeader({ eyebrow, title, subtitle, action }: { eyebrow: string; title: string; subtitle?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="text-xs uppercase tracking-widest text-gold/70">{eyebrow}</p>
        <h1 className="mt-1 font-display text-3xl font-semibold text-cream">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-mist">{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}

export function useToast() {
  const [toast, setToast] = useState<string | null>(null)
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 4000)
    return () => clearTimeout(t)
  }, [toast])
  const ToastEl = (
    <AnimatePresence>
      {toast && (
        <motion.div
          className="fixed bottom-6 left-1/2 z-[90] -translate-x-1/2 rounded-full border border-gold/30 bg-ink-900/90 px-5 py-2.5 text-sm text-cream shadow-card backdrop-blur"
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}
        >
          {toast}
        </motion.div>
      )}
    </AnimatePresence>
  )
  return { toast, setToast, ToastEl }
}

export function act(res: { ok: boolean; error?: string }, okMsg: string, setToast: (t: string) => void) {
  setToast(res.ok ? okMsg : res.error ?? 'Action failed')
}
