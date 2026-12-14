import { AnimatePresence, motion } from 'motion/react'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { SearchFilters } from '../../api/client'
import { EVENT_CATEGORIES } from '../../api/types'
import { titleCase } from '../../lib/format'
import { cn } from '../../lib/utils'

export type SortKey = 'date' | 'price-asc' | 'price-desc' | 'seats'
export const SORT_LABELS: Record<SortKey, string> = { date: 'Soonest', 'price-asc': 'Price ↑', 'price-desc': 'Price ↓', seats: 'Most seats' }

interface FilterBarProps {
  filters: SearchFilters
  sort: SortKey
  onChange: (filters: SearchFilters) => void
  onSortChange: (sort: SortKey) => void
}

const inputClass = 'w-full rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5 font-mono text-sm text-white placeholder:text-white/30 focus:border-lime focus:outline-none [color-scheme:dark]'

/** Search box, category chips, and an expandable panel for venue, dates and price. */
export function FilterBar({ filters, sort, onChange, onSortChange }: FilterBarProps) {
  const [name, setName] = useState(filters.name ?? '')
  const [expanded, setExpanded] = useState(Boolean(filters.venue || filters.from || filters.to || filters.minPrice || filters.maxPrice))
  const set = (key: keyof SearchFilters, value: string) => onChange({ ...filters, [key]: value })

  // The last name this box sent, so a change made elsewhere (AI search, back button) can be told apart from our own.
  const sentName = useRef(filters.name ?? '')

  // Debounce typing so we search once the user pauses.
  useEffect(() => {
    const timer = setTimeout(() => {
      if (name === (filters.name ?? '')) return
      sentName.current = name
      onChange({ ...filters, name })
    }, 300)
    return () => clearTimeout(timer)
  }, [name]) // eslint-disable-line react-hooks/exhaustive-deps

  // Show filters set from outside: copy in a new name, and open the panel when it holds active filters.
  useEffect(() => {
    const external = filters.name ?? ''
    if (external !== sentName.current) {
      sentName.current = external
      setName(external)
    }
  }, [filters.name])
  const hasPanelFilters = Boolean(filters.venue || filters.from || filters.to || filters.minPrice || filters.maxPrice)
  useEffect(() => {
    if (hasPanelFilters) setExpanded(true)
  }, [hasPanelFilters])

  const activeCount = [filters.venue, filters.from, filters.to, filters.minPrice, filters.maxPrice].filter(Boolean).length

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row">
        <label className="relative flex-1">
          <span className="sr-only">Search events by name</span>
          <Search className="pointer-events-none absolute top-1/2 left-5 size-5 -translate-y-1/2 text-white/40" />
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Search events, artists, shows…" className="w-full rounded-full border border-white/10 bg-panel py-4 pr-5 pl-14 text-lg text-white placeholder:text-white/30 focus:border-lime focus:outline-none" />
        </label>
        <div className="flex gap-3">
          <label className="relative">
            <span className="sr-only">Sort events</span>
            <select value={sort} onChange={(e) => onSortChange(e.target.value as SortKey)} className="h-full appearance-none rounded-full border border-white/10 bg-panel px-6 py-4 font-mono text-sm text-white focus:border-lime focus:outline-none">
              {Object.entries(SORT_LABELS).map(([key, label]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>
          </label>
          <button type="button" aria-expanded={expanded} onClick={() => setExpanded((v) => !v)} className={cn('flex items-center gap-2 rounded-full border px-5 font-medium transition', expanded ? 'border-lime text-lime' : 'border-white/10 text-white/80 hover:border-white/30')}>
            <SlidersHorizontal className="size-4" /> Filters{activeCount > 0 && <span className="grid size-5 place-items-center rounded-full bg-lime font-mono text-[10px] text-black">{activeCount}</span>}
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Category">
        {['', ...EVENT_CATEGORIES].map((category) => {
          const active = (filters.category ?? '') === category
          return (
            <button key={category || 'all'} type="button" aria-pressed={active} onClick={() => set('category', category)} className={cn('rounded-full border px-4 py-2 text-sm font-medium transition', active ? 'border-lime bg-lime text-black' : 'border-white/10 text-white/60 hover:border-white/30 hover:text-white')}>
              {category ? titleCase(category) : 'All'}
            </button>
          )
        })}
      </div>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <div className="grid gap-4 rounded-3xl border border-white/[0.07] bg-panel p-5 sm:grid-cols-2 lg:grid-cols-5">
              {([['venue', 'Venue', 'text', 'e.g. Mumbai'], ['from', 'From', 'date', ''], ['to', 'To', 'date', ''], ['minPrice', 'Min price ₹', 'number', '0'], ['maxPrice', 'Max price ₹', 'number', 'Any']] as const).map(([key, label, type, placeholder]) => (
                <label key={key} className="space-y-1.5">
                  <span className="font-mono text-[10px] tracking-[0.2em] text-white/45 uppercase">{label}</span>
                  <input type={type} min={type === 'number' ? 0 : undefined} placeholder={placeholder} value={filters[key] ?? ''} onChange={(e) => set(key, e.target.value)} className={inputClass} />
                </label>
              ))}
              <button type="button" onClick={() => { setName(''); onChange({}) }} className="flex items-center gap-1 justify-self-start font-mono text-xs tracking-widest text-white/50 uppercase hover:text-white lg:col-span-5">
                <X className="size-3" /> Clear all filters
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
