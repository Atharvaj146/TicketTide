import type { SearchFilters } from '../api/client'
import { formatPrice } from './eventRules'
import { titleCase } from './format'

// Filter dates are calendar days (YYYY-MM-DD); format them in UTC so they never shift a day.
const day = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', timeZone: 'UTC' })
const formatDay = (iso: string) => day.format(new Date(`${iso}T00:00:00Z`))

/** Short chips that show what a search was understood as, e.g. ["Comedy", "5 Jan – 6 Jan", "Up to ₹1,000"]. */
export function describeFilters(filters: SearchFilters): string[] {
  const chips: string[] = []
  if (filters.name) chips.push(`“${filters.name}”`)
  if (filters.category) chips.push(titleCase(filters.category))
  if (filters.venue) chips.push(`in ${filters.venue}`)

  const { from, to } = filters
  if (from && to) chips.push(from === to ? formatDay(from) : `${formatDay(from)} – ${formatDay(to)}`)
  else if (from) chips.push(`From ${formatDay(from)}`)
  else if (to) chips.push(`Until ${formatDay(to)}`)

  const min = filters.minPrice ? Number(filters.minPrice) : undefined
  const max = filters.maxPrice !== undefined && filters.maxPrice !== '' ? Number(filters.maxPrice) : undefined
  if (max === 0) chips.push('Free')
  else if (min !== undefined && max !== undefined) chips.push(`${formatPrice(min)} – ${formatPrice(max)}`)
  else if (min !== undefined) chips.push(`From ${formatPrice(min)}`)
  else if (max !== undefined) chips.push(`Up to ${formatPrice(max)}`)
  return chips
}
