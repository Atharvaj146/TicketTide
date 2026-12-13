import { ArrowRight, CalendarCheck, Search, Ticket } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { EventGridSkeleton } from '../components/events/EventSkeleton'
import { CategoryMarquee } from '../components/home/CategoryMarquee'
import { EventCarousel } from '../components/home/EventCarousel'
import { FeaturedEvent } from '../components/home/FeaturedEvent'
import { HomeHero } from '../components/home/HomeHero'
import { Reveal } from '../components/motion/primitives'
import { useEvents } from '../hooks/useEvents'
import { bookingAvailability } from '../lib/eventRules'
import { useNow } from '../lib/useNow'

export function SectionHeading({ eyebrow, title, action }: { eyebrow: string; title: string; action?: React.ReactNode }) {
  return (
    <Reveal className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="font-mono text-xs tracking-[0.3em] text-lime uppercase">{eyebrow}</p>
        <h2 className="mt-3 font-display text-4xl font-semibold tracking-tight text-white sm:text-6xl">{title}</h2>
      </div>
      {action}
    </Reveal>
  )
}

const STEPS = [
  { icon: Search, title: 'Discover', text: 'Search by name, venue, category, date or budget.' },
  { icon: Ticket, title: 'Choose', text: 'Pick how many seats you need and see the total instantly.' },
  { icon: CalendarCheck, title: 'Go', text: 'Your tickets live in one place. Plans change? Cancel before showtime.' },
]

export function HomePage() {
  const { user } = useAuth()
  const now = useNow()
  const { events } = useEvents({}, Boolean(user))
  const bookable = events?.filter((e) => bookingAvailability(e, now).canBook) ?? []
  const stats = events
    ? { events: events.length, seats: events.reduce((sum, e) => sum + e.seatsAvailable, 0), categories: new Set(events.map((e) => e.category)).size }
    : undefined

  return (
    <main>
      <HomeHero signedIn={Boolean(user)} stats={stats} />
      <CategoryMarquee signedIn={Boolean(user)} />

      <div className="mx-auto max-w-7xl space-y-32 px-5 pt-28 sm:px-8">
        {user ? (
          <>
            {bookable[0] && (
              <section aria-labelledby="featured">
                <SectionHeading eyebrow="Featured" title="Don't miss this" />
                <FeaturedEvent event={bookable[0]} now={now} />
              </section>
            )}
            <section>
              <SectionHeading
                eyebrow="Coming up"
                title="On the calendar"
                action={
                  <Link to="/events" className="group inline-flex items-center gap-2 font-semibold text-white/70 hover:text-lime">
                    See all events <ArrowRight className="size-4 transition group-hover:translate-x-1" />
                  </Link>
                }
              />
              {events === null ? <EventGridSkeleton count={3} /> : <EventCarousel events={events} now={now} />}
            </section>
          </>
        ) : (
          <section>
            <SectionHeading eyebrow="How it works" title="Three steps to showtime" />
            <div className="grid gap-px overflow-hidden rounded-3xl border border-white/[0.07] bg-white/[0.07] md:grid-cols-3">
              {STEPS.map(({ icon: Icon, title, text }, i) => (
                <Reveal key={title} delay={i * 0.1} className="bg-panel p-8 sm:p-10">
                  <span className="font-mono text-xs text-white/30">0{i + 1}</span>
                  <Icon className="mt-8 size-7 text-lime" />
                  <h3 className="mt-6 font-display text-3xl font-medium text-white">{title}</h3>
                  <p className="mt-3 text-white/55">{text}</p>
                </Reveal>
              ))}
            </div>
            <Reveal className="mt-16 text-center">
              <Link to="/register" className="inline-flex items-center gap-3 rounded-full bg-white px-7 py-4 font-semibold text-black transition hover:bg-lime">
                Create a free account <ArrowRight className="size-4" />
              </Link>
            </Reveal>
          </section>
        )}
      </div>
    </main>
  )
}
