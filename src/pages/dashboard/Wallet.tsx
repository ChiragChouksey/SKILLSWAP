import { useMemo } from 'react'
import { Coins, Download, Sparkles, TrendingDown, TrendingUp } from 'lucide-react'
import { useSkillSwap } from '../../store/SkillSwapContext'
import { EmptyState } from './Overview'
import { cn, fmtDateTime } from '../../lib/utils'
import type { LedgerEntry } from '../../types'

const TX_STYLES: Record<LedgerEntry['type'], string> = {
  'Initial Credits': 'border-sky-400/30 text-sky-300 bg-sky-400/10',
  'Booking Deduction': 'border-red-400/30 text-red-300 bg-red-400/10',
  'Cancellation Refund': 'border-emerald-400/30 text-emerald-300 bg-emerald-400/10',
  'Mentor Earnings': 'border-gold/40 text-gold-light bg-gold/10',
}

export default function Wallet() {
  const { state, memberById, balanceOf, earnedOf, spentOf, ledgerOf } = useSkillSwap()
  const member = memberById(state.currentMemberId)!
  const ledger = useMemo(() => ledgerOf(member.id), [ledgerOf, member.id])

  const exportCsv = () => {
    const rows = [
      ['Date', 'Type', 'Amount', 'Booking ID', 'Note'],
      ...ledger.map((t) => [
        new Date(t.createdAt).toLocaleString(),
        t.type,
        String(t.amount),
        t.bookingId ?? '',
        (t.note ?? '').replace(/,/g, ';'),
      ]),
    ]
    const csv = rows.map((r) => r.map((c) => `"${c}"`).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `skillswap-wallet-${member.name.replace(/\s+/g, '-').toLowerCase()}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-widest text-gold/70">Wallet</p>
          <h1 className="mt-1 font-display text-3xl font-semibold text-cream">Credit Wallet</h1>
          <p className="mt-1 text-sm text-mist">Balance = initial credits + all ledger transactions.</p>
        </div>
        <button onClick={exportCsv} className="btn-ghost !px-4 !py-2 text-xs" disabled={!ledger.length}>
          <Download size={14} /> Export CSV
        </button>
      </div>

      {/* Balance hero */}
      <div className="card relative mb-6 overflow-hidden p-8">
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-gold/10 blur-3xl" />
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div>
            <p className="flex items-center gap-2 text-xs uppercase tracking-widest text-mist">
              <Coins size={13} className="text-gold" /> Available Balance
            </p>
            <p className="mt-2 font-display text-6xl font-semibold text-gold-gradient">
              {balanceOf(member.id)}
              <span className="ml-2 text-xl font-normal text-mist">credits</span>
            </p>
          </div>
          <div className="flex gap-8">
            <div>
              <p className="flex items-center gap-1.5 text-xs text-mist"><TrendingUp size={12} className="text-emerald-300" /> Earned</p>
              <p className="mt-1 font-display text-2xl font-semibold text-emerald-300">+{earnedOf(member.id)}</p>
            </div>
            <div>
              <p className="flex items-center gap-1.5 text-xs text-mist"><TrendingDown size={12} className="text-red-300" /> Spent</p>
              <p className="mt-1 font-display text-2xl font-semibold text-red-300">−{spentOf(member.id)}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Ledger */}
      <section className="card overflow-hidden">
        <div className="border-b border-white/[0.06] px-5 py-4">
          <h2 className="font-display text-lg font-semibold text-cream">Transaction History</h2>
        </div>
        {ledger.length === 0 ? (
          <EmptyState text="No transactions yet." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="border-b border-white/[0.06] text-left text-[11px] uppercase tracking-wider text-mist">
                  <th className="px-5 py-3 font-medium">Date</th>
                  <th className="px-5 py-3 font-medium">Type</th>
                  <th className="px-5 py-3 font-medium">Booking ID</th>
                  <th className="px-5 py-3 font-medium">Note</th>
                  <th className="px-5 py-3 text-right font-medium">Amount</th>
                </tr>
              </thead>
              <tbody>
                {[...ledger].reverse().map((t) => (
                  <tr key={t.id} className="border-b border-white/[0.04] transition hover:bg-white/[0.02]">
                    <td className="whitespace-nowrap px-5 py-3 text-xs text-mist">{fmtDateTime(t.createdAt)}</td>
                    <td className="px-5 py-3">
                      <span className={cn('chip', TX_STYLES[t.type])}>{t.type}</span>
                    </td>
                    <td className="px-5 py-3 font-mono text-[11px] text-mist">{t.bookingId ?? '—'}</td>
                    <td className="max-w-[220px] truncate px-5 py-3 text-xs text-mist">{t.note ?? '—'}</td>
                    <td className={cn('px-5 py-3 text-right font-semibold', t.amount >= 0 ? 'text-emerald-300' : 'text-red-300')}>
                      {t.amount >= 0 ? '+' : ''}{t.amount}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="flex items-center gap-2 border-t border-white/[0.06] bg-white/[0.02] px-5 py-3 text-[11px] text-mist/70">
          <Sparkles size={11} className="text-gold" />
          Every balance change has a matching ledger entry. Credits are only earned after sessions complete.
        </div>
      </section>
    </div>
  )
}
