import { AnimatePresence, motion } from 'motion/react'
import { ArrowLeft, Check, Loader2, ShieldCheck } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { api, ApiError } from '../api/client'
import type { Booking, EventItem } from '../api/types'
import { Barcode, TicketStub } from '../components/booking/TicketStub'
import { EmptyState } from '../components/events/EventSkeleton'
import { Skeleton } from '../components/ui/skeleton'
import { eventImage } from '../lib/eventImages'
import { bookingAvailability, formatPrice } from '../lib/eventRules'
import { bookingReference, dateParts } from '../lib/format'
import { useNow } from '../lib/useNow'

/** Review the order, confirm, and receive an e-ticket. */
export function CheckoutPage() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const now = useNow()
  const [event, setEvent] = useState<EventItem | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [booking, setBooking] = useState<Booking | null>(null)
  const tickets = Math.max(1, Math.floor(Number(params.get('tickets')) || 1))

  useEffect(() => {
    api.getEvent(Number(id)).then(setEvent, (err) => setError(err instanceof ApiError ? err.message : 'Could not load this event.'))
  }, [id])

  async function confirm() {
    setSubmitting(true)
    setError(null)
    try {
      setBooking(await api.bookTickets(Number(id), tickets))
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Booking failed. Please try again.')
      api.getEvent(Number(id)).then(setEvent, () => undefined)
    } finally {
      setSubmitting(false)
    }
  }

  if (!event && !error) return <main className="mx-auto max-w-5xl px-5 pt-32"><Skeleton className="h-96 rounded-3xl bg-white/[0.04]" /></main>
  if (!event) return <main className="mx-auto max-w-3xl px-5 pt-40"><EmptyState title="Event not found" hint={error ?? ''} /></main>

  const date = dateParts(event.startsAt)
  const total = Math.round(event.price * tickets * 100) / 100
  const availability = bookingAvailability(event, now)
  const tooMany = tickets > event.seatsAvailable

  return (
    <main className="mx-auto max-w-5xl px-5 pt-32 sm:px-8">
      <AnimatePresence mode="wait">
        {booking ? (
          <motion.section key="done" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="space-y-10">
            <div className="text-center">
              <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 15, delay: 0.1 }} className="mx-auto grid size-16 place-items-center rounded-full bg-lime text-black">
                <Check className="size-8" strokeWidth={3} />
              </motion.span>
              <h1 className="mt-6 font-display text-5xl font-semibold tracking-tight text-white sm:text-6xl">You&apos;re going.</h1>
              <p className="mt-3 text-white/55">Your tickets are confirmed and saved to My Tickets.</p>
            </div>
            <motion.div initial={{ rotateX: 70, opacity: 0 }} animate={{ rotateX: 0, opacity: 1 }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.25 }} style={{ transformPerspective: 1200 }}>
              <TicketStub
                main={
                  <>
                    <p className="font-mono text-[10px] tracking-[0.25em] text-lime uppercase">{event.category} · Admit {booking.tickets}</p>
                    <p className="mt-3 font-display text-4xl font-semibold text-white">{event.name}</p>
                    <p className="mt-2 text-white/55">{event.venue}</p>
                    <p className="mt-6 font-mono text-sm text-white/80">{date.weekday} {date.day} {date.month} · {date.time}</p>
                  </>
                }
                stub={
                  <div className="space-y-4">
                    <p className="font-mono text-[10px] tracking-[0.25em] text-white/40">BOOKING REF</p>
                    <p className="font-mono text-lg text-white">{bookingReference(booking.id)}</p>
                    <Barcode value={bookingReference(booking.id)} />
                    <p className="font-mono text-sm text-lime">{formatPrice(booking.totalPrice)}</p>
                  </div>
                }
              />
            </motion.div>
            <div className="flex flex-wrap justify-center gap-3">
              <Link to="/bookings" className="rounded-full bg-lime px-6 py-3 font-semibold text-black">View my tickets</Link>
              <Link to="/events" className="rounded-full border border-white/15 px-6 py-3 font-semibold text-white hover:border-white/40">Keep exploring</Link>
            </div>
          </motion.section>
        ) : (
          <motion.section key="review" exit={{ opacity: 0, y: -20 }} className="space-y-8">
            <Link to={`/events/${event.id}`} className="inline-flex items-center gap-2 text-sm text-white/60 hover:text-white"><ArrowLeft className="size-4" /> Back to event</Link>
            <h1 className="font-display text-5xl font-semibold tracking-tight text-white sm:text-6xl">Checkout</h1>
            <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
              <div className="flex gap-5 rounded-3xl border border-white/[0.08] bg-panel p-5">
                <img src={eventImage(event, 400)} alt="" className="size-28 shrink-0 rounded-2xl object-cover sm:size-36" />
                <div className="min-w-0">
                  <p className="font-mono text-[10px] tracking-[0.25em] text-lime uppercase">{event.category}</p>
                  <p className="mt-2 font-display text-2xl font-medium text-white sm:text-3xl">{event.name}</p>
                  <p className="mt-1 text-sm text-white/55">{event.venue}</p>
                  <p className="mt-3 font-mono text-sm text-white/80">{date.long} · {date.time}</p>
                </div>
              </div>
              <div className="space-y-5 rounded-3xl border border-white/[0.08] bg-panel p-6">
                <dl className="space-y-3 font-mono text-sm">
                  <div className="flex justify-between text-white/60"><dt>{tickets} × {formatPrice(event.price)}</dt><dd>{formatPrice(total)}</dd></div>
                  <div className="flex justify-between text-white/60"><dt>Booking fee</dt><dd>₹0</dd></div>
                  <div className="flex justify-between border-t border-white/10 pt-3 text-base text-white"><dt>Total</dt><dd className="text-lime">{formatPrice(total)}</dd></div>
                </dl>
                {error && <p role="alert" className="rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">{error}</p>}
                {!availability.canBook && <p role="alert" className="text-sm text-amber-300">{availability.reason} — this event can&apos;t be booked.</p>}
                {availability.canBook && tooMany && <p role="alert" className="text-sm text-amber-300">Only {event.seatsAvailable} seat(s) left. Go back and choose fewer tickets.</p>}
                <button type="button" onClick={confirm} disabled={submitting || !availability.canBook || tooMany} className="flex w-full items-center justify-center gap-2 rounded-full bg-lime px-6 py-4 font-semibold text-black transition hover:shadow-[0_0_40px_-8px] hover:shadow-lime disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-white/40 disabled:shadow-none">
                  {submitting && <Loader2 className="size-4 animate-spin" />} Confirm booking
                </button>
                <p className="flex items-center gap-2 text-xs text-white/40"><ShieldCheck className="size-4" /> Confirms instantly. No card needed. Cancel any time before the event starts.</p>
              </div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </main>
  )
}
