import type { EventCategory } from '../api/types'

/** Each category gets its own accent so the grid is easy to scan. */
export const CATEGORY_STYLES: Record<EventCategory, { badge: string; banner: string; emoji: string }> = {
  concert: { badge: 'bg-fuchsia-500/15 text-fuchsia-300', banner: 'from-fuchsia-500 to-purple-600', emoji: '🎸' },
  conference: { badge: 'bg-sky-500/15 text-sky-300', banner: 'from-sky-500 to-indigo-600', emoji: '🎤' },
  sports: { badge: 'bg-emerald-500/15 text-emerald-300', banner: 'from-emerald-500 to-teal-600', emoji: '🏏' },
  theatre: { badge: 'bg-rose-500/15 text-rose-300', banner: 'from-rose-500 to-red-600', emoji: '🎭' },
  comedy: { badge: 'bg-amber-500/15 text-amber-300', banner: 'from-amber-400 to-orange-500', emoji: '😂' },
  festival: { badge: 'bg-lime-500/15 text-lime-300', banner: 'from-lime-500 to-green-600', emoji: '🎉' },
  workshop: { badge: 'bg-cyan-500/15 text-cyan-300', banner: 'from-cyan-500 to-blue-600', emoji: '🛠️' },
  other: { badge: 'bg-slate-500/15 text-slate-300', banner: 'from-slate-500 to-slate-700', emoji: '🎟️' },
}

export function CategoryBadge({ category }: { category: EventCategory }) {
  return (
    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${CATEGORY_STYLES[category].badge}`}>
      {category}
    </span>
  )
}
