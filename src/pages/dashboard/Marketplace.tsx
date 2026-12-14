import { useMemo, useState } from 'react'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import { useSkillSwap } from '../../store/SkillSwapContext'
import { SkillCard } from '../../components/SkillCard'
import { BookingModal } from '../../components/BookingModal'
import { CATEGORIES, LEVELS, cn } from '../../lib/utils'
import type { Offer } from '../../types'

type SortKey = 'default' | 'credits-asc' | 'rating-desc'

export default function Marketplace() {
  const { state, offerRating, bookingsOf } = useSkillSwap()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<string>('All')
  const [level, setLevel] = useState<string>('All')
  const [sort, setSort] = useState<SortKey>('default')
  const [bookOffer, setBookOffer] = useState<Offer | null>(null)
  const [showFilters, setShowFilters] = useState(false)

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    let list = state.offers.filter((o) => {
      const mentor = state.members.find((m) => m.id === o.mentorId)
      const matchesQ = !q || o.title.toLowerCase().includes(q) || mentor?.name.toLowerCase().includes(q)
      const matchesC = category === 'All' || o.category === category
      const matchesL = level === 'All' || o.level === level
      return matchesQ && matchesC && matchesL
    })
    if (sort === 'credits-asc') list = [...list].sort((a, b) => a.credits - b.credits)
    if (sort === 'rating-desc')
      list = [...list].sort((a, b) => offerRating(b.id).avg - offerRating(a.id).avg || offerRating(b.id).count - offerRating(a.id).count)
    return list
  }, [state.offers, state.members, query, category, level, sort, offerRating])

  const activeFilterCount = (category !== 'All' ? 1 : 0) + (level !== 'All' ? 1 : 0)

  const filters = (
    <div className="flex flex-wrap items-center gap-2">
      <select value={category} onChange={(e) => setCategory(e.target.value)} className="input !w-auto !py-2 text-xs" aria-label="Category">
        <option value="All">All categories</option>
        {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
      </select>
      <select value={level} onChange={(e) => setLevel(e.target.value)} className="input !w-auto !py-2 text-xs" aria-label="Level">
        <option value="All">All levels</option>
        {LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
      </select>
      {activeFilterCount > 0 && (
        <button
          onClick={() => { setCategory('All'); setLevel('All') }}
          className="chip !text-gold-light hover:!border-gold/40"
        >
          <X size={11} /> Clear ({activeFilterCount})
        </button>
      )}
    </div>
  )

  return (
    <div>
      <div className="mb-6">
        <p className="text-xs uppercase tracking-widest text-gold/70">Marketplace</p>
        <h1 className="mt-1 font-display text-3xl font-semibold text-cream">Skill Marketplace</h1>
        <p className="mt-1 text-sm text-mist">{state.offers.length} offers from your fellow students.</p>
      </div>

      {/* Search + sort */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-mist" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search skills or mentors…"
            className="input !pl-10"
          />
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={cn('btn-ghost !px-4 !py-2 text-xs sm:hidden', showFilters && 'border-gold/50 text-gold-light')}
          >
            <SlidersHorizontal size={14} /> Filters{activeFilterCount ? ` (${activeFilterCount})` : ''}
          </button>
          <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)} className="input !w-auto !py-2 text-xs" aria-label="Sort">
            <option value="default">Sort: Featured</option>
            <option value="credits-asc">Credits: Low → High</option>
            <option value="rating-desc">Rating: High → Low</option>
          </select>
        </div>
      </div>

      <div className={cn('mb-6', !showFilters && 'hidden sm:block')}>{filters}</div>

      {/* Recommended for you */}
      {(() => {
        const bookedCats = new Set(bookingsOf(state.currentMemberId).map((b) => state.offers.find((o) => o.id === b.offerId)?.category).filter(Boolean))
        const recs = state.offers.filter((o) => bookedCats.has(o.category) && o.mentorId !== state.currentMemberId).slice(0, 3)
        if (!recs.length) return null
        return (
          <div className="mb-6">
            <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-gold/70">Recommended for you</p>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {recs.map((o) => <SkillCard key={o.id} offer={o} onBook={setBookOffer} compact />)}
            </div>
          </div>
        )
      })()}

      {/* Results */}
      {results.length === 0 ? (
        <div className="card flex flex-col items-center py-16 text-center">
          <Search size={32} className="mb-4 text-mist/50" />
          <p className="font-display text-lg text-cream">No skills match your filters</p>
          <p className="mt-1 text-sm text-mist">Try a different search term or clear the filters.</p>
          <button
            onClick={() => { setQuery(''); setCategory('All'); setLevel('All') }}
            className="btn-ghost mt-5 !px-5 !py-2 text-xs"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {results.map((o) => (
            <SkillCard key={o.id} offer={o} onBook={setBookOffer} />
          ))}
        </div>
      )}

      <BookingModal offer={bookOffer} onClose={() => setBookOffer(null)} />
    </div>
  )
}
