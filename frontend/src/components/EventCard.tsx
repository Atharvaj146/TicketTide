import { useState, type ReactNode } from 'react'
import type { EventItem } from '../api/types'
import { bookingAvailability, formatDateTime, formatPrice } from '../lib/eventRules'
import { CATEGORY_STYLES, CategoryBadge } from './CategoryBadge'

interface EventCardProps {
  event: EventItem
  now: Date
  onBook: (event: EventItem, tickets: number) => void
  busy?: boolean
  /** Optional extra controls (e.g. admin actions) shown under the card. */
  footer?: ReactNode
}

export function EventCard({ event, now, onBook, busy = false, footer }: EventCardProps) {
  const [tickets, setTickets] = useState(1)
  const availability = bookingAvailability(event, now)
  const maxTickets = Math.max(1, event.seatsAvailable)
  const style = CATEGORY_STYLES[event.category]
  const lowStock = availability.canBook && event.seatsAvailable <= 10

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200 transition hover:-translate-y-0.5 hover:shadow-lg">
      <div className={`flex h-24 items-center justify-between bg-gradient-to-br px-5 ${style.banner}`}>
        <span className="text-4xl drop-shadow" aria-hidden>
          {style.emoji}
        </span>
        <span className="rounded-lg bg-white/90 px-3 py-1 text-lg font-bold text-slate-900">{formatPrice(event.price)}</span>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex items-center justify-between gap-2">
          <CategoryBadge category={event.category} />
          <span className="font-mono text-xs text-slate-400">{event.code}</span>
        </div>
        <h3 className="text-lg font-bold leading-tight text-slate-900">{event.name}</h3>
        <dl className="space-y-1 text-sm text-slate-600">
          <div className="flex gap-2">
            <dt aria-label="When">📅</dt>
            <dd>{formatDateTime(event.startsAt)}</dd>
          </div>
          <div className="flex gap-2">
            <dt aria-label="Where">📍</dt>
            <dd>{event.venue}</dd>
          </div>
        </dl>
        {event.description && <p className="line-clamp-2 text-sm text-slate-500">{event.description}</p>}

        <p className={`text-sm font-medium ${event.seatsAvailable === 0 ? 'text-rose-600' : lowStock ? 'text-amber-600' : 'text-emerald-700'}`}>
          {event.seatsAvailable === 0 ? 'No seats left' : `${event.seatsAvailable} seats left`}
        </p>

        <div className="mt-auto flex items-center gap-3 pt-2">
          {availability.canBook && (
            <div className="flex items-center rounded-lg ring-1 ring-slate-300">
              <button
                type="button"
                aria-label="Decrease tickets"
                className="px-3 py-2 text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                disabled={tickets <= 1}
                onClick={() => setTickets((t) => Math.max(1, t - 1))}
              >
                −
              </button>
              <span aria-label="Tickets selected" className="w-8 text-center font-semibold tabular-nums">
                {tickets}
              </span>
              <button
                type="button"
                aria-label="Increase tickets"
                className="px-3 py-2 text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                disabled={tickets >= maxTickets}
                onClick={() => setTickets((t) => Math.min(maxTickets, t + 1))}
              >
                +
              </button>
            </div>
          )}
          <button
            type="button"
            disabled={!availability.canBook || busy}
            onClick={() => onBook(event, tickets)}
            className="flex-1 rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-white shadow-sm transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-600"
          >
            {availability.canBook ? (busy ? 'Booking…' : `Book ${tickets}`) : availability.reason}
          </button>
        </div>
        {footer}
      </div>
    </article>
  )
}
