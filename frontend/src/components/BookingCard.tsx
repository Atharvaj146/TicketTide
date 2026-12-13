import type { Booking } from '../api/types'
import { canCancel, formatDateTime, formatPrice, hasStarted } from '../lib/eventRules'
import { CategoryBadge } from './CategoryBadge'

interface BookingCardProps {
  booking: Booking
  now: Date
  onCancel: (booking: Booking) => void
  busy?: boolean
}

export function BookingCard({ booking, now, onCancel, busy = false }: BookingCardProps) {
  const cancelled = booking.status === 'cancelled'
  const past = hasStarted(booking.event.startsAt, now)

  return (
    <article
      className={`flex flex-col gap-4 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:flex-row sm:items-center ${cancelled ? 'opacity-70' : ''}`}
    >
      <div className="flex-1 space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <CategoryBadge category={booking.event.category as Booking['event']['category']} />
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
              cancelled ? 'bg-slate-200 text-slate-700' : past ? 'bg-slate-100 text-slate-600' : 'bg-emerald-100 text-emerald-800'
            }`}
          >
            {cancelled ? 'Cancelled' : past ? 'Attended / past' : 'Confirmed'}
          </span>
        </div>
        <h3 className={`text-lg font-bold text-slate-900 ${cancelled ? 'line-through' : ''}`}>{booking.event.name}</h3>
        <p className="text-sm text-slate-600">
          {formatDateTime(booking.event.startsAt)} · {booking.event.venue}
        </p>
        <p className="text-xs text-slate-400">
          Booked {formatDateTime(booking.bookedAt)}
          {booking.cancelledAt && ` · Cancelled ${formatDateTime(booking.cancelledAt)}`}
        </p>
      </div>

      <div className="flex items-center gap-4 sm:flex-col sm:items-end">
        <div className="text-right">
          <p className="text-sm text-slate-500">
            {booking.tickets} {booking.tickets === 1 ? 'ticket' : 'tickets'}
          </p>
          <p className="text-xl font-bold text-slate-900">{formatPrice(booking.totalPrice)}</p>
        </div>
        {canCancel(booking, now) && (
          <button
            type="button"
            aria-label="Cancel booking"
            disabled={busy}
            onClick={() => onCancel(booking)}
            className="rounded-lg px-4 py-2 text-sm font-semibold text-rose-700 ring-1 ring-rose-300 transition hover:bg-rose-50 disabled:opacity-50"
          >
            {busy ? 'Cancelling…' : 'Cancel'}
          </button>
        )}
      </div>
    </article>
  )
}
