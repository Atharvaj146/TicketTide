import { AnimatePresence, motion } from 'motion/react'
import { ArrowLeft, Check, Loader2, RotateCcw, ShieldCheck, Timer } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { api, ApiError } from '../api/client'
import type { Booking, EventItem, Hold } from '../api/types'
import { TicketQr } from '../components/booking/TicketQr'
import { TicketStub } from '../components/booking/TicketStub'
import { EmptyState } from '../components/events/EventSkeleton'
import { Skeleton } from '../components/ui/skeleton'
import { eventImage } from '../lib/eventImages'
import { formatPrice } from '../lib/eventRules'
import { holdCountdown } from '../lib/hold'
import { bookingReference, dateParts } from '../lib/format'
import { useNow } from '../lib/useNow'

/** Holds the seats for 10 minutes, then confirms them into a booking and shows the e-ticket. */
export function CheckoutPage() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const now = useNow(1000)
  const [event, setEvent] = useState<EventItem | null>(null)
  const [hold, setHold] = useState<Hold | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [holding, setHolding] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [booking, setBooking] = useState<Booking | null>(null)
  // Read once: during the page-exit animation this component sees the next route's URL,
  // and must not place a new hold from it.
  const [{ eventId, tickets, offeredHoldId }] = useState(() => ({
    eventId: Number(id),
    tickets: Math.max(1, Math.floor(Number(params.get('tickets')) || 1)),
    // Set when arriving from a waitlist offer: the seats are already held.
    offeredHoldId: Number(params.get('hold')) || null,
  }))

  // Reserves the seats. A repeat call replaces the previous hold on the server, so it is safe to retry.
  const placeHold = useCallback(async (isCurrent: () => boolean = () => true) => {
    setHolding(true)
    setError(null)
    try {
      const placed = await api.holdSeats(eventId, tickets)
      if (isCurrent()) setHold(placed)
    } catch (err) {
      if (isCurrent()) setError(err instanceof ApiError ? err.message : 'Could not reserve your seats. Please try again.')
    } finally {
      if (isCurrent()) setHolding(false)
    }
  }, [eventId, tickets])

  // Loads the hold a waitlist offer made, instead of placing a new one.
  const loadOffer = useCallback(async (holdId: number, isCurrent: () => boolean) => {
    try {
      const offer = await api.getHold(holdId)
      if (!isCurrent()) return
      setHold(offer)
      if (offer.status === 'confirmed') setError('You have already booked these seats. Find them in My Tickets.')
    } catch (err) {
      if (isCurrent()) setError(err instanceof ApiError ? err.message : 'Could not load your offer.')
    } finally {
      if (isCurrent()) setHolding(false)
    }
  }, [])

  useEffect(() => {
    let current = true
    api.getEvent(eventId).then(
      (loaded) => current && setEvent(loaded),
      (err) => current && setError(err instanceof ApiError ? err.message : 'Could not load this event.'),
    )
    if (offeredHoldId) void loadOffer(offeredHoldId, () => current)
    else void placeHold(() => current)
    return () => {
      current = false
    }
  }, [eventId, offeredHoldId, placeHold, loadOffer])

  async function confirm() {
    if (!hold) return
    setSubmitting(true)
    setError(null)
    try {
      setBooking(await api.confirmHold(hold.id))
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Booking failed. Please try again.')
      if (err instanceof ApiError && err.code === 'HOLD_EXPIRED') setHold({ ...hold, status: 'expired' })
    } finally {
      setSubmitting(false)
    }
  }

  /**
   * Gives the seats back straight away when the buyer leaves checkout. A waitlist
   * offer is kept, so going back does not throw away a place someone waited for.
   */
  function releaseHold() {
    if (hold?.status === 'active' && !booking && !offeredHoldId) void api.releaseHold(hold.id).catch(() => undefined)
  }

  if (!event && !error) return <main className="mx-auto max-w-5xl px-5 pt-32"><Skeleton className="h-96 rounded-3xl bg-white/[0.04]" /></main>
  if (!event) return <main className="mx-auto max-w-3xl px-5 pt-40"><EmptyState title="Event not found" hint={error ?? ''} /></main>

  const date = dateParts(event.startsAt)
  const total = hold ? hold.totalPrice : Math.round(event.price * tickets * 100) / 100
  const countdown = hold ? holdCountdown(hold.expiresAt, now) : null
  const expired = hold !== null && hold.status !== 'confirmed' && (hold.status !== 'active' || countdown!.expired)
  const live = hold?.status === 'active' && !expired
  const canConfirm = live && !submitting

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
              <p className="mt-3 text-white/55">Your tickets are confirmed and saved to My Tickets. Show the QR code at the door.</p>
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
                    <TicketQr bookingId={booking.id} size={112} />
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
            <Link to={`/events/${event.id}`} onClick={releaseHold} className="inline-flex items-center gap-2 text-sm text-white/60 hover:text-white"><ArrowLeft className="size-4" /> Back to event</Link>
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
                {holding && <p className="flex items-center gap-2 font-mono text-sm text-white/60"><Loader2 className="size-4 animate-spin" /> Reserving your seats…</p>}
                {countdown && live && (
                  <div role="timer" aria-live="off" className={`flex items-center justify-between rounded-2xl border px-4 py-3 ${countdown.urgent ? 'animate-pulse border-amber-400/40 bg-amber-400/10 text-amber-200' : 'border-lime/30 bg-lime/10 text-lime'}`}>
                    <span className="flex items-center gap-2 text-sm"><Timer className="size-4" /> {hold!.tickets} seat(s) held for you</span>
                    <span className="font-mono text-lg tabular-nums">{countdown.label}</span>
                  </div>
                )}
                {expired && (
                  <div role="alert" className="space-y-3 rounded-2xl border border-amber-400/30 bg-amber-400/10 px-4 py-3 text-sm text-amber-200">
                    <p>Your 10-minute hold ran out, so the seats went back on sale.</p>
                    <button type="button" onClick={() => void placeHold()} className="inline-flex items-center gap-2 font-semibold text-white hover:underline"><RotateCcw className="size-4" /> Hold seats again</button>
                  </div>
                )}
                <dl className="space-y-3 font-mono text-sm">
                  <div className="flex justify-between text-white/60"><dt>{tickets} × {formatPrice(total / tickets)}</dt><dd>{formatPrice(total)}</dd></div>
                  <div className="flex justify-between text-white/60"><dt>Booking fee</dt><dd>₹0</dd></div>
                  <div className="flex justify-between border-t border-white/10 pt-3 text-base text-white"><dt>Total</dt><dd className="text-lime">{formatPrice(total)}</dd></div>
                </dl>
                {error && !expired && <p role="alert" className="rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">{error}</p>}
                <button type="button" onClick={confirm} disabled={!canConfirm} className="flex w-full items-center justify-center gap-2 rounded-full bg-lime px-6 py-4 font-semibold text-black transition hover:shadow-[0_0_40px_-8px] hover:shadow-lime disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-white/40 disabled:shadow-none">
                  {submitting && <Loader2 className="size-4 animate-spin" />} Confirm booking
                </button>
                <p className="flex items-center gap-2 text-xs text-white/40"><ShieldCheck className="size-4" /> Your seats are reserved while you check out. No card needed. Cancel any time before the event starts.</p>
              </div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </main>
  )
}
