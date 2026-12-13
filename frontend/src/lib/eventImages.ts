import type { EventCategory } from '../api/types'

/** Curated Unsplash photos per category (checked by hand to match the category). */
const PHOTOS: Record<EventCategory, string[]> = {
  concert: ['photo-1501281668745-f7f57925c3b4', 'photo-1470229722913-7c0e2dbbafd3', 'photo-1459749411175-04bf5292ceea'],
  conference: ['photo-1540575467063-178a50c2df87'],
  sports: ['photo-1531415074968-036ba1b575da'],
  theatre: ['photo-1503095396549-807759245b35', 'photo-1585699324551-f6c309eedeca'],
  comedy: ['photo-1507676184212-d03ab07a01bf'],
  festival: ['photo-1533174072545-7a4b6ad7a6c3', 'photo-1514525253161-7a46d19cd819', 'photo-1492684223066-81342ee5ff30'],
  workshop: ['photo-1552664730-d307ca884978'],
  other: ['photo-1585699324551-f6c309eedeca'],
}

/** A stable image for an event: same event, same photo, across every page. */
export function eventImage(event: { id: number; category: EventCategory }, width = 1200): string {
  const options = PHOTOS[event.category] ?? PHOTOS.other
  const id = options[event.id % options.length]
  return `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=70`
}

export const HERO_IMAGE = `https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&w=2000&q=70`
