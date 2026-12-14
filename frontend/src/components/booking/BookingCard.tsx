import { QrCode } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Booking } from '../../api/types'
import { canCancel, formatPrice, hasStarted } from '../../lib/eventRules'
import { bookingReference, dateParts } from '../../lib/format'
import { cn } from '../../lib/utils'
import { Barcode, TicketStub } from './TicketStub'

interface BookingCardProps {
  booking: Booking
  now: Date
  onCancel: (booking: Booking) => void
  /** Opens the booking's QR ticket. */
  onShowTicket?: (booking: Booking) => void
  busy?: boolean
}

const STATUS_STYLE = {
  confirmed: 'bg-lime/15 text-lime',
  cancelled: 'bg-white/10 text-white/50',
  past: 'bg-white/5 text-white/40',
  checkedIn: 'bg-sky-400/15 text-sky-300',
}

/** One booking rendered as an e-ticket, with Cancel only while cancellation is allowed. */
export function BookingCard({ booking, now, onCancel, onShowTicket, busy = false }: BookingCardProps) {
  const cancelled = booking.status === 'cancelled'
  const checkedIn = !cancelled && booking.checkedInAt !== null
  const past = !cancelled && !checkedIn && hasStarted(booking.event.startsAt, now)
  const statusKey = cancelled ? 'cancelled' : checkedIn ? 'checkedIn' : past ? 'past' : 'confirmed'
  const statusLabel = { cancelled: 'Cancelled', checkedIn: 'Checked in', past: 'Past event', confirmed: 'Confirmed' }[statusKey]
  const date = dateParts(booking.event.startsAt)
  const reference = bookingReference(booking.id)

  return (
    <TicketStub
      muted={cancelled || past}
      main={
        <div className="flex h-full flex-col justify-between gap-6">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className={cn('rounded-full px-3 py-1 font-mono text-[10px] tracking-[0.2em] uppercase', STATUS_STYLE[statusKey])}>
                {statusLabel}
              </span>
              <span className="font-mono text-[10px] tracking-[0.2em] text-white/40 uppercase">{booking.event.category}</span>
            </div>
            <Link to={`/events/${booking.event.id}`} className={cn('mt-4 block font-display text-3xl font-medium text-white hover:text-lime', cancelled && 'line-through decoration-white/30')}>
              {booking.event.name}
            </Link>
            <p className="mt-1 text-white/50">{booking.event.venue}</p>
          </div>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <p className="font-mono text-sm text-white/80">
              {date.weekday} {date.day} {date.month} · {date.time}
            </p>
            <div className="flex flex-wrap gap-2">
            {!cancelled && onShowTicket && (
              <button
                type="button"
                aria-label="Show ticket"
                onClick={() => onShowTicket(booking)}
                className="inline-flex items-center gap-2 rounded-full bg-lime px-5 py-2 text-sm font-semibold text-black transition hover:shadow-[0_0_30px_-8px] hover:shadow-lime"
              >
                <QrCode className="size-4" /> Ticket
              </button>
            )}
            {canCancel(booking, now) && (
              <button
                type="button"
                aria-label="Cancel booking"
                disabled={busy}
                onClick={() => onCancel(booking)}
                className="rounded-full border border-white/15 px-5 py-2 text-sm font-medium text-white/70 transition hover:border-red-400/60 hover:text-red-300 disabled:opacity-50"
              >
                {busy ? 'Cancelling…' : 'Cancel'}
              </button>
            )}
            </div>
          </div>
        </div>
      }
      stub={
        <div className="space-y-3">
          <p className="font-mono text-[10px] tracking-[0.25em] text-white/40">ADMIT</p>
          <p className="font-display text-3xl text-white">{booking.tickets} {booking.tickets === 1 ? 'ticket' : 'tickets'}</p>
          <p className="font-mono text-lg text-lime">{formatPrice(booking.totalPrice)}</p>
          <Barcode value={reference} />
          <p className="font-mono text-[11px] tracking-widest text-white/50">{reference}</p>
        </div>
      }
    />
  )
}
