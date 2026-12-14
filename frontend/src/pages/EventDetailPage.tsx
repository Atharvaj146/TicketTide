import { motion, useScroll, useTransform } from 'motion/react'
import { ArrowLeft, CalendarPlus, Clock, MapPin, Share2, Users } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { api, ApiError } from '../api/client'
import type { EventItem, WaitlistEntry } from '../api/types'
import { TicketSelector } from '../components/booking/TicketSelector'
import { WaitlistJoin } from '../components/booking/WaitlistJoin'
import { SELLING_FAST_THRESHOLD, seatStatus } from '../components/events/EventCard'
import { EmptyState } from '../components/events/EventSkeleton'
import { Reveal, WordReveal } from '../components/motion/primitives'
import { Skeleton } from '../components/ui/skeleton'
import { downloadIcs } from '../lib/calendar'
import { hasStarted } from '../lib/eventRules'
import { eventImage } from '../lib/eventImages'
import { dateParts, timeUntil, titleCase } from '../lib/format'
import { useNow } from '../lib/useNow'

export function EventDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const now = useNow()
  const [event, setEvent] = useState<EventItem | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [waitlistEntry, setWaitlistEntry] = useState<WaitlistEntry | null>(null)
  const { scrollY } = useScroll()
  const imageY = useTransform(scrollY, [0, 600], ['0%', '20%'])

  useEffect(() => {
    api.getEvent(Number(id)).then(setEvent, (err) => setError(err instanceof ApiError ? err.message : 'Could not load this event.'))
    // The user's open place in this event's queue, if any (a waiting entry or a live offer).
    api.myWaitlist().then(
      (entries) => setWaitlistEntry(entries.find((e) => e.event.id === Number(id) && (e.status === 'waiting' || e.status === 'offered')) ?? null),
      () => undefined,
    )
  }, [id])

  if (error) return <main className="mx-auto max-w-3xl px-5 pt-40"><EmptyState title="Event not found" hint={error} action={<Link to="/events" className="text-lime">Back to events</Link>} /></main>
  if (!event) return <DetailSkeleton />

  const date = dateParts(event.startsAt)
  const status = seatStatus(event, now)
  const showWaitlist = !hasStarted(event.startsAt, now) && (waitlistEntry !== null || event.seatsAvailable <= SELLING_FAST_THRESHOLD)

  async function share() {
    const url = window.location.href
    if (navigator.share) await navigator.share({ title: event!.name, url }).catch(() => undefined)
    else {
      await navigator.clipboard.writeText(url)
      toast.success('Link copied')
    }
  }

  return (
    <main>
      <section className="grain relative h-[72svh] min-h-[480px] overflow-hidden">
        <motion.img src={eventImage(event, 2000)} alt="" style={{ y: imageY }} className="absolute inset-0 size-full scale-110 object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/50 to-ink/30" />
        <div className="relative mx-auto flex h-full max-w-7xl flex-col justify-between px-5 pt-24 pb-12 sm:px-8">
          <Link to="/events" className="inline-flex w-fit items-center gap-2 rounded-full border border-white/15 bg-black/30 px-4 py-2 text-sm text-white/80 backdrop-blur-md hover:text-white">
            <ArrowLeft className="size-4" /> All events
          </Link>
          <div>
            <p className="font-mono text-xs tracking-[0.3em] text-lime uppercase">{titleCase(event.category)} · {timeUntil(event.startsAt, now)}</p>
            <h1 className="mt-4 max-w-5xl font-display text-[clamp(2.75rem,8vw,7.5rem)] leading-[0.92] font-semibold tracking-tight text-white">
              <WordReveal text={event.name} />
            </h1>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-14 sm:px-8 lg:grid-cols-[1fr_420px]">
        <div className="space-y-14">
          <Reveal className="grid gap-px overflow-hidden rounded-3xl border border-white/[0.07] bg-white/[0.07] sm:grid-cols-3">
            {[
              [Clock, 'When', `${date.long}`, date.time],
              [MapPin, 'Where', event.venue, 'Venue'],
              [Users, 'Availability', status.label, `Code ${event.code}`],
            ].map(([Icon, label, value, sub]) => {
              const I = Icon as typeof Clock
              return (
                <div key={label as string} className="bg-panel p-6">
                  <I className="size-5 text-lime" />
                  <p className="mt-4 font-mono text-[10px] tracking-[0.2em] text-white/40 uppercase">{label as string}</p>
                  <p className="mt-1 text-white">{value as string}</p>
                  <p className="font-mono text-xs text-white/40">{sub as string}</p>
                </div>
              )
            })}
          </Reveal>

          <Reveal>
            <h2 className="font-display text-3xl font-medium text-white">About this event</h2>
            <p className="mt-4 max-w-2xl text-lg leading-relaxed text-white/60">{event.description || 'More details coming soon.'}</p>
          </Reveal>

          <Reveal className="flex flex-wrap gap-3">
            <button type="button" onClick={() => downloadIcs(event)} className="inline-flex items-center gap-2 rounded-full border border-white/10 px-5 py-3 text-sm font-medium text-white/80 transition hover:border-lime hover:text-lime">
              <CalendarPlus className="size-4" /> Add to calendar
            </button>
            <button type="button" onClick={share} className="inline-flex items-center gap-2 rounded-full border border-white/10 px-5 py-3 text-sm font-medium text-white/80 transition hover:border-lime hover:text-lime">
              <Share2 className="size-4" /> Share
            </button>
            <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(event.venue)}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full border border-white/10 px-5 py-3 text-sm font-medium text-white/80 transition hover:border-lime hover:text-lime">
              <MapPin className="size-4" /> Open in Maps
            </a>
          </Reveal>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-3xl border border-white/[0.08] bg-panel p-7">
            <p className="font-display text-2xl font-medium text-white">Get tickets</p>
            <p className="mt-1 text-sm text-white/50">Choose how many seats you need.</p>
            <div className="mt-8">
              <TicketSelector event={event} now={now} onContinue={(tickets) => navigate(`/checkout/${event.id}?tickets=${tickets}`)} />
            </div>
            {showWaitlist && (
              <div className="mt-6">
                <WaitlistJoin event={event} entry={waitlistEntry} onJoined={setWaitlistEntry} />
              </div>
            )}
          </div>
        </aside>
      </div>
    </main>
  )
}

function DetailSkeleton() {
  return (
    <main role="status" aria-label="Loading event">
      <Skeleton className="h-[72svh] min-h-[480px] w-full rounded-none bg-white/[0.04]" />
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-14 sm:px-8 lg:grid-cols-[1fr_420px]">
        <Skeleton className="h-40 rounded-3xl bg-white/[0.04]" />
        <Skeleton className="h-80 rounded-3xl bg-white/[0.04]" />
      </div>
    </main>
  )
}
