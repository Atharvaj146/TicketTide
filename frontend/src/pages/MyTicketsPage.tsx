import { motion } from 'motion/react'
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { api, ApiError } from '../api/client'
import type { Booking, WaitlistEntry } from '../api/types'
import { BookingCard } from '../components/booking/BookingCard'
import { TicketQr } from '../components/booking/TicketQr'
import { WaitlistCard } from '../components/booking/WaitlistCard'
import { EmptyState } from '../components/events/EventSkeleton'
import { WordReveal } from '../components/motion/primitives'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogTitle } from '../components/ui/dialog'
import { Skeleton } from '../components/ui/skeleton'
import { canCancel, formatPrice } from '../lib/eventRules'
import { bookingReference, dateParts } from '../lib/format'
import { cn } from '../lib/utils'
import { useNow } from '../lib/useNow'

type Tab = 'upcoming' | 'history'

/** The user's dashboard: upcoming tickets, history, spend, and cancellation. */
export function MyTicketsPage() {
  const now = useNow(1000)
  const [waitlist, setWaitlist] = useState<WaitlistEntry[]>([])
  const [leaving, setLeaving] = useState<number | null>(null)
  const [bookings, setBookings] = useState<Booking[] | null>(null)
  const [tab, setTab] = useState<Tab>('upcoming')
  const [pending, setPending] = useState<Booking | null>(null)
  const [cancelling, setCancelling] = useState(false)
  const [showing, setShowing] = useState<Booking | null>(null)

  const load = useCallback(async () => {
    api.myWaitlist().then(setWaitlist, () => setWaitlist([]))
    try {
      setBookings(await api.myBookings())
    } catch (err) {
      setBookings([])
      toast.error(err instanceof ApiError ? err.message : 'Could not load your tickets.')
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  async function confirmCancel() {
    if (!pending) return
    setCancelling(true)
    try {
      await api.cancelBooking(pending.id)
      toast.success(`Cancelled — ${pending.tickets} seat(s) released for ${pending.event.name}.`)
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Cancellation failed.')
    } finally {
      setCancelling(false)
      setPending(null)
      void load()
    }
  }

  async function leaveWaitlist(entry: WaitlistEntry) {
    setLeaving(entry.id)
    try {
      await api.leaveWaitlist(entry.id)
      toast.success(`You left the waitlist for ${entry.event.name}.`)
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Could not leave the waitlist.')
    } finally {
      setLeaving(null)
      void load()
    }
  }

  // Only open places in line and live offers; past outcomes are not worth a card.
  const openWaitlist = waitlist.filter((e) => e.status === 'waiting' || e.status === 'offered')
  const upcoming = bookings?.filter((b) => canCancel(b, now)) ?? []
  const history = bookings?.filter((b) => !canCancel(b, now)) ?? []
  const shown = tab === 'upcoming' ? upcoming : history
  const spent = upcoming.reduce((sum, b) => sum + b.totalPrice, 0)

  return (
    <main className="mx-auto max-w-5xl px-5 pt-32 sm:px-8">
      <header className="flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-xs tracking-[0.3em] text-lime uppercase">Dashboard</p>
          <h1 className="mt-4 font-display text-6xl font-semibold tracking-tight text-white sm:text-7xl"><WordReveal text="My Tickets" /></h1>
        </div>
        <dl className="flex gap-8 font-mono">
          <div><dt className="text-[10px] tracking-[0.2em] text-white/40">UPCOMING</dt><dd className="mt-1 text-2xl text-white">{upcoming.length}</dd></div>
          <div><dt className="text-[10px] tracking-[0.2em] text-white/40">TICKETS</dt><dd className="mt-1 text-2xl text-white">{upcoming.reduce((n, b) => n + b.tickets, 0)}</dd></div>
          <div><dt className="text-[10px] tracking-[0.2em] text-white/40">ACTIVE SPEND</dt><dd className="mt-1 text-2xl text-lime">{formatPrice(spent)}</dd></div>
        </dl>
      </header>

      {openWaitlist.length > 0 && (
        <section aria-label="Waitlist" className="mt-12 space-y-4">
          <h2 className="font-mono text-xs tracking-[0.3em] text-white/50 uppercase">Waitlist</h2>
          {openWaitlist.map((entry) => (
            <WaitlistCard key={entry.id} entry={entry} now={now} onLeave={leaveWaitlist} busy={leaving === entry.id} />
          ))}
        </section>
      )}

      <div role="tablist" aria-label="Bookings" className="mt-12 inline-flex rounded-full border border-white/10 p-1">
        {([['upcoming', `Upcoming (${upcoming.length})`], ['history', `Past & cancelled (${history.length})`]] as const).map(([key, label]) => (
          <button key={key} role="tab" aria-selected={tab === key} onClick={() => setTab(key)} className={cn('relative rounded-full px-5 py-2 text-sm font-medium transition', tab === key ? 'text-black' : 'text-white/60 hover:text-white')}>
            {tab === key && <motion.span layoutId="tab-pill" className="absolute inset-0 rounded-full bg-lime" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
            <span className="relative">{label}</span>
          </button>
        ))}
      </div>

      <section className="mt-8 space-y-5">
        {bookings === null ? (
          [0, 1].map((i) => <Skeleton key={i} className="h-48 rounded-3xl bg-white/[0.04]" />)
        ) : shown.length === 0 ? (
          <EmptyState
            title={tab === 'upcoming' ? 'No upcoming tickets' : 'Nothing here yet'}
            hint={tab === 'upcoming' ? 'Your next night out is a few clicks away.' : 'Past and cancelled bookings will show up here.'}
            action={tab === 'upcoming' && <Link to="/events" className="rounded-full bg-lime px-6 py-3 font-semibold text-black">Browse events</Link>}
          />
        ) : (
          shown.map((booking, i) => (
            <motion.div key={booking.id} layout initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <BookingCard booking={booking} now={now} onCancel={setPending} onShowTicket={setShowing} busy={cancelling && pending?.id === booking.id} />
            </motion.div>
          ))
        )}
      </section>

      <Dialog open={Boolean(showing)} onOpenChange={(open) => !open && setShowing(null)}>
        <DialogContent className="border-white/10 bg-panel text-center">
          {showing && (
            <>
              <DialogTitle className="font-display text-2xl">{showing.event.name}</DialogTitle>
              <DialogDescription>
                Admit {showing.tickets} · {dateParts(showing.event.startsAt).long} · {dateParts(showing.event.startsAt).time}
              </DialogDescription>
              <div className="my-2 flex justify-center"><TicketQr bookingId={showing.id} size={220} /></div>
              <p className="font-mono text-sm text-white/70">{bookingReference(showing.id)}</p>
              <p className="text-xs text-white/45">
                {showing.checkedInAt
                  ? `Checked in at ${dateParts(showing.checkedInAt).time}. This ticket can't be used again.`
                  : 'Show this code at the door. It can be scanned once.'}
              </p>
            </>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(pending)} onOpenChange={(open) => !open && !cancelling && setPending(null)}>
        <DialogContent className="border-white/10 bg-panel">
          <DialogTitle className="font-display text-2xl">Cancel this booking?</DialogTitle>
          <DialogDescription>
            {pending && `${pending.tickets} ticket(s) for ${pending.event.name} will be released. This can't be undone.`}
          </DialogDescription>
          <DialogFooter>
            <button type="button" onClick={() => setPending(null)} disabled={cancelling} className="rounded-full border border-white/15 px-5 py-2.5 text-sm font-medium text-white">Keep tickets</button>
            <button type="button" onClick={confirmCancel} disabled={cancelling} className="rounded-full bg-red-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-400 disabled:opacity-60">
              {cancelling ? 'Cancelling…' : 'Yes, cancel'}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  )
}
