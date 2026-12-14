import { Hourglass, Loader2, Minus, Plus } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { api, ApiError } from '../../api/client'
import type { EventItem, WaitlistEntry } from '../../api/types'

interface WaitlistJoinProps {
  event: EventItem
  /** The user's waiting entry or live offer for this event, if any. */
  entry: WaitlistEntry | null
  onJoined: (entry: WaitlistEntry) => void
}

/**
 * Shown when an event is sold out or nearly so: queue for more seats than are
 * left. If the user is already queued, shows their place or their offer.
 */
export function WaitlistJoin({ event, entry, onJoined }: WaitlistJoinProps) {
  const min = event.seatsAvailable + 1
  const [tickets, setTickets] = useState(min)
  const [joining, setJoining] = useState(false)

  if (entry?.status === 'offered' && entry.hold) {
    return (
      <div className="rounded-2xl border border-lime/40 bg-lime/[0.06] p-5">
        <p className="font-medium text-white">Seats are waiting for you</p>
        <p className="mt-1 text-sm text-white/60">{entry.tickets} seat(s) were freed up and are held in your name.</p>
        <Link to={`/checkout/${event.id}?hold=${entry.hold.id}&tickets=${entry.tickets}`} className="mt-4 inline-block rounded-full bg-lime px-5 py-2.5 text-sm font-semibold text-black">
          Complete booking
        </Link>
      </div>
    )
  }

  if (entry?.status === 'waiting') {
    return (
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
        <p className="flex items-center gap-2 font-medium text-white"><Hourglass className="size-4 text-lime" /> You&apos;re #{entry.position} in line</p>
        <p className="mt-1 text-sm text-white/60">
          for {entry.tickets} ticket(s). When seats free up, they&apos;re held for you for 30 minutes. Track it in{' '}
          <Link to="/bookings" className="text-lime hover:underline">My Tickets</Link>.
        </p>
      </div>
    )
  }

  async function join() {
    setJoining(true)
    try {
      const joined = await api.joinWaitlist(event.id, tickets)
      toast.success(`You're #${joined.position} on the waitlist for ${event.name}.`)
      onJoined(joined)
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Could not join the waitlist.')
    } finally {
      setJoining(false)
    }
  }

  const stepButton = 'grid size-9 place-items-center rounded-full border border-white/10 text-white transition hover:border-lime hover:text-lime disabled:pointer-events-none disabled:opacity-30'

  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
      <p className="font-medium text-white">{event.seatsAvailable === 0 ? 'Sold out? Join the waitlist' : `Need more than ${event.seatsAvailable}? Join the waitlist`}</p>
      <p className="mt-1 text-sm text-white/60">If seats free up, they&apos;re held for you for 30 minutes, first come first served.</p>
      <div className="mt-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button type="button" aria-label="Fewer waitlist tickets" className={stepButton} disabled={tickets <= min} onClick={() => setTickets((t) => t - 1)}><Minus className="size-4" /></button>
          <span aria-label="Waitlist tickets" className="w-6 text-center font-mono text-lg text-white">{tickets}</span>
          <button type="button" aria-label="More waitlist tickets" className={stepButton} disabled={tickets >= min + 9} onClick={() => setTickets((t) => t + 1)}><Plus className="size-4" /></button>
        </div>
        <button type="button" onClick={join} disabled={joining} className="inline-flex items-center gap-2 rounded-full border border-lime/50 px-5 py-2.5 text-sm font-semibold text-lime transition hover:bg-lime hover:text-black disabled:opacity-50">
          {joining && <Loader2 className="size-4 animate-spin" />} Join waitlist
        </button>
      </div>
    </div>
  )
}
