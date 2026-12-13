import { motion } from 'motion/react'
import { ArrowUpRight, MapPin } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { EventItem } from '../../api/types'
import { eventImage } from '../../lib/eventImages'
import { bookingAvailability, formatPrice } from '../../lib/eventRules'
import { dateParts } from '../../lib/format'
import { cn } from '../../lib/utils'

export const SELLING_FAST_THRESHOLD = 10

/** Availability label shared by cards and the event page. */
export function seatStatus(event: EventItem, now: Date): { label: string; tone: 'lime' | 'amber' | 'muted' } {
  const availability = bookingAvailability(event, now)
  if (!availability.canBook) return { label: availability.reason, tone: 'muted' }
  if (event.seatsAvailable <= SELLING_FAST_THRESHOLD) return { label: `Selling fast · ${event.seatsAvailable} left`, tone: 'amber' }
  return { label: `${event.seatsAvailable} left`, tone: 'lime' }
}

const TONES = { lime: 'text-lime', amber: 'text-amber-300', muted: 'text-white/40' }

/** Poster-style card linking to the event page. */
export function EventCard({ event, now, index = 0 }: { event: EventItem; now: Date; index?: number }) {
  const date = dateParts(event.startsAt)
  const status = seatStatus(event, now)
  const unavailable = status.tone === 'muted'

  return (
    <motion.div
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: (index % 3) * 0.08 }}
    >
      <Link
        to={`/events/${event.id}`}
        className="group relative block overflow-hidden rounded-3xl border border-white/[0.07] bg-panel transition duration-500 hover:-translate-y-1 hover:border-lime/40 focus-visible:outline-2 focus-visible:outline-lime"
      >
        <div className="relative aspect-[4/3] overflow-hidden">
          <img
            src={eventImage(event, 800)}
            alt=""
            loading="lazy"
            className={cn('size-full object-cover transition duration-[1.2s] ease-out group-hover:scale-105', unavailable && 'grayscale')}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-panel via-panel/20 to-transparent" />
          <div className="absolute top-4 left-4 rounded-2xl border border-white/10 bg-black/50 px-3 py-2 text-center backdrop-blur-md">
            <p className="font-mono text-[10px] tracking-[0.2em] text-white/60">{date.month}</p>
            <p className="font-display text-2xl leading-none font-semibold text-white">{date.day}</p>
          </div>
          <span className="absolute top-4 right-4 rounded-full bg-black/50 px-3 py-1 font-mono text-[10px] tracking-[0.2em] text-white/80 uppercase backdrop-blur-md">
            {event.category}
          </span>
        </div>

        <div className="space-y-4 p-5 pt-1">
          <div className="flex items-start justify-between gap-4">
            <h3 className="font-display text-2xl leading-tight font-medium text-white">{event.name}</h3>
            <ArrowUpRight className="mt-1 size-5 shrink-0 text-white/30 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-lime" />
          </div>
          <p className="flex items-center gap-1.5 text-sm text-white/50">
            <MapPin className="size-3.5" />
            <span>{event.venue}</span>
          </p>
          <div className="flex items-center justify-between border-t border-white/[0.07] pt-4">
            <span className="font-mono text-sm text-white">{formatPrice(event.price)}</span>
            <span className={cn('font-mono text-xs tracking-wide uppercase', TONES[status.tone])}>{status.label}</span>
          </div>
        </div>
      </Link>
    </motion.div>
  )
}
