import { useState, type FormEvent } from 'react'
import type { SearchFilters } from '../api/client'
import { EVENT_CATEGORIES } from '../api/types'
import { Field, PrimaryButton, SelectField } from './ui'

const EMPTY: SearchFilters = { name: '', venue: '', category: '', from: '', to: '', minPrice: '', maxPrice: '' }

/** Search form for name, venue, category, date range and price range. */
export function EventFilters({ onSearch }: { onSearch: (filters: SearchFilters) => void }) {
  const [filters, setFilters] = useState<SearchFilters>(EMPTY)
  const [expanded, setExpanded] = useState(false)
  const set = (key: keyof SearchFilters) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setFilters({ ...filters, [key]: e.target.value })

  const submit = (e: FormEvent) => {
    e.preventDefault()
    onSearch(filters)
  }

  const reset = () => {
    setFilters(EMPTY)
    onSearch({})
  }

  return (
    <form onSubmit={submit} className="space-y-4 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200" aria-label="Search events">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex-1">
          <Field label="Search by name" placeholder="e.g. Rock Night" value={filters.name} onChange={set('name')} />
        </div>
        <div className="sm:w-48">
          <SelectField label="Category" value={filters.category} onChange={set('category')}>
            <option value="">All categories</option>
            {EVENT_CATEGORIES.map((category) => (
              <option key={category} value={category} className="capitalize">
                {category[0].toUpperCase() + category.slice(1)}
              </option>
            ))}
          </SelectField>
        </div>
        <PrimaryButton type="submit">Search</PrimaryButton>
        <button type="button" onClick={() => setExpanded((v) => !v)} className="rounded-lg px-3 py-2 text-sm font-semibold text-indigo-700 hover:bg-indigo-50" aria-expanded={expanded}>
          {expanded ? 'Fewer filters' : 'More filters'}
        </button>
      </div>

      {expanded && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <Field label="Venue" placeholder="e.g. Mumbai" value={filters.venue} onChange={set('venue')} />
          <Field label="From date" type="date" value={filters.from} onChange={set('from')} />
          <Field label="To date" type="date" value={filters.to} onChange={set('to')} />
          <Field label="Min price (₹)" type="number" min={0} value={filters.minPrice} onChange={set('minPrice')} />
          <Field label="Max price (₹)" type="number" min={0} value={filters.maxPrice} onChange={set('maxPrice')} />
          <div className="sm:col-span-2 lg:col-span-5">
            <button type="button" onClick={reset} className="text-sm font-semibold text-slate-500 hover:text-slate-800">
              Clear all filters
            </button>
          </div>
        </div>
      )}
    </form>
  )
}
