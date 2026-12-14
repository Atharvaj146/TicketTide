import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import type { SearchFilters } from '../api/client'
import type { EventItem } from '../api/types'
import { EventCard } from '../components/events/EventCard'
import { EmptyState, EventGridSkeleton } from '../components/events/EventSkeleton'
import { AiSearchBox } from '../components/events/AiSearchBox'
import { FilterBar, type SortKey } from '../components/events/FilterBar'
import { WordReveal } from '../components/motion/primitives'
import { useEvents } from '../hooks/useEvents'
import { useNow } from '../lib/useNow'

const FILTER_KEYS = ['name', 'venue', 'category', 'from', 'to', 'minPrice', 'maxPrice'] as const

const SORTERS: Record<SortKey, (a: EventItem, b: EventItem) => number> = {
  date: (a, b) => a.startsAt.localeCompare(b.startsAt),
  'price-asc': (a, b) => a.price - b.price,
  'price-desc': (a, b) => b.price - a.price,
  seats: (a, b) => b.seatsAvailable - a.seatsAvailable,
}

/** Event discovery: filters live in the URL so results can be shared and survive reloads. */
export function DiscoverPage() {
  const now = useNow()
  const [params, setParams] = useSearchParams()
  const filters = useMemo(() => {
    const result: SearchFilters = {}
    for (const key of FILTER_KEYS) {
      const value = params.get(key)
      if (value) result[key] = value
    }
    return result
  }, [params])
  const sort = (params.get('sort') as SortKey) || 'date'
  const { events, error } = useEvents(filters)
  const sorted = useMemo(() => (events ? [...events].sort(SORTERS[sort] ?? SORTERS.date) : null), [events, sort])

  const update = (next: SearchFilters, nextSort: SortKey = sort) => {
    const query = new URLSearchParams()
    Object.entries(next).forEach(([key, value]) => value && query.set(key, value))
    if (nextSort !== 'date') query.set('sort', nextSort)
    setParams(query, { replace: true })
  }

  return (
    <main className="mx-auto max-w-7xl px-5 pt-32 sm:px-8">
      <header className="mb-12">
        <p className="font-mono text-xs tracking-[0.3em] text-lime uppercase">Discover</p>
        <h1 className="mt-4 font-display text-[clamp(2.75rem,7vw,6rem)] leading-[0.95] font-semibold tracking-tight text-white">
          <WordReveal text="Find your next night out." />
        </h1>
      </header>

      <AiSearchBox onFilters={(result) => update(result.filters)} />
      <FilterBar filters={filters} sort={sort} onChange={(next) => update(next)} onSortChange={(next) => update(filters, next)} />

      <section className="mt-12" aria-live="polite">
        {error && <p role="alert" className="mb-6 rounded-2xl border border-red-500/30 bg-red-500/10 px-5 py-4 text-red-200">{error}</p>}
        {sorted === null ? (
          <EventGridSkeleton />
        ) : sorted.length === 0 ? (
          <EmptyState title="Nothing matches — yet." hint="Try a different date, a wider price range, or clear the filters." />
        ) : (
          <>
            <p className="mb-6 font-mono text-xs tracking-[0.2em] text-white/40 uppercase">{sorted.length} event{sorted.length === 1 ? '' : 's'}</p>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {sorted.map((event, i) => (
                <EventCard key={event.id} event={event} now={now} index={i} />
              ))}
            </div>
          </>
        )}
      </section>
    </main>
  )
}
