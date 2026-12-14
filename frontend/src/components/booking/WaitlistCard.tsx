import { Clock, Hourglass } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { WaitlistEntry } from '../../api/types'
import { dateParts } from '../../lib/format'
import { holdCountdown } from '../../lib/hold'
import { cn } from '../../lib/utils'

interface WaitlistCardProps {
  entry: WaitlistEntry
  now: Date
  onLeave: (entry: WaitlistEntry) => void
  busy?: boolean
}

/** A waitlist place: position and Leave while waiting, or a timed offer that links to checkout. */
export function WaitlistCard({ entry, now, onLeave, busy = false }: WaitlistCardProps) {
  const countdown = entry.status === 'offered' && entry.hold ? holdCountdown(entry.hold.expiresAt, now) : null
  // The server marks an offer missed on its next request; until then, the clock already knows.
  const offered = countdown !== null && !countdown.expired
  const label = offered
    ? 'Seats offered'
    : entry.status === 'waiting'
      ? `#${entry.position} in line`
      : entry.status === 'booked'
        ? 'Booked'
        : entry.status === 'left'
          ? 'Left waitlist'
          : 'Offer missed'
  const date = dateParts(entry.event.startsAt)

  return (
    <div className={cn('flex flex-col gap-5 rounded-3xl border p-6 sm:flex-row sm:items-center sm:justify-between', offered ? 'border-lime/40 bg-lime/[0.06]' : 'border-white/[0.08] bg-panel')}>
      <div className="min-w-0">
        <span className={cn('inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[10px] tracking-[0.2em] uppercase', offered ? 'bg-lime text-black' : 'bg-white/10 text-white/60')}>
          {offered ? <Clock className="size-3" /> : <Hourglass className="size-3" />} {label}
        </span>
        <Link to={`/events/${entry.event.id}`} className="mt-3 block font-display text-2xl font-medium text-white hover:text-lime">{entry.event.name}</Link>
        <p className="mt-1 font-mono text-sm text-white/55">
          {entry.tickets} {entry.tickets === 1 ? 'ticket' : 'tickets'} · {date.weekday} {date.day} {date.month} · {date.time}
        </p>
      </div>

      {offered && (
        <div className="flex items-center gap-4">
          <p className={cn('font-mono text-lg tabular-nums', countdown.urgent ? 'text-amber-300' : 'text-lime')}>{countdown.label}</p>
          <Link to={`/checkout/${entry.event.id}?hold=${entry.hold!.id}&tickets=${entry.tickets}`} className="rounded-full bg-lime px-5 py-2.5 text-sm font-semibold text-black">
            Complete booking
          </Link>
        </div>
      )}
      {entry.status === 'waiting' && (
        <button
          type="button"
          aria-label="Leave waitlist"
          disabled={busy}
          onClick={() => onLeave(entry)}
          className="self-start rounded-full border border-white/15 px-5 py-2 text-sm font-medium text-white/70 transition hover:border-red-400/60 hover:text-red-300 disabled:opacity-50 sm:self-auto"
        >
          {busy ? 'Leaving…' : 'Leave'}
        </button>
      )}
    </div>
  )
}
