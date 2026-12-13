import type { EventCategory } from '../api/types'

/** Each category gets its own accent so the grid is easy to scan. */
export const CATEGORY_STYLES: Record<EventCategory, { badge: string; banner: string; emoji: string }> = {
  concert: { badge: 'bg-fuchsia-100 text-fuchsia-800', banner: 'from-fuchsia-500 to-purple-600', emoji: '🎸' },
  conference: { badge: 'bg-sky-100 text-sky-800', banner: 'from-sky-500 to-indigo-600', emoji: '🎤' },
  sports: { badge: 'bg-emerald-100 text-emerald-800', banner: 'from-emerald-500 to-teal-600', emoji: '🏏' },
  theatre: { badge: 'bg-rose-100 text-rose-800', banner: 'from-rose-500 to-red-600', emoji: '🎭' },
  comedy: { badge: 'bg-amber-100 text-amber-800', banner: 'from-amber-400 to-orange-500', emoji: '😂' },
  festival: { badge: 'bg-lime-100 text-lime-800', banner: 'from-lime-500 to-green-600', emoji: '🎉' },
  workshop: { badge: 'bg-cyan-100 text-cyan-800', banner: 'from-cyan-500 to-blue-600', emoji: '🛠️' },
  other: { badge: 'bg-slate-100 text-slate-800', banner: 'from-slate-500 to-slate-700', emoji: '🎟️' },
}

export function CategoryBadge({ category }: { category: EventCategory }) {
  return (
    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${CATEGORY_STYLES[category].badge}`}>
      {category}
    </span>
  )
}
