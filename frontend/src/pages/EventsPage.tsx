import { useCallback, useEffect, useState } from 'react'
import { api, ApiError, type SearchFilters } from '../api/client'
import type { EventItem } from '../api/types'
import { useAuth } from '../auth/AuthContext'
import { EventCard } from '../components/EventCard'
import { EventFilters } from '../components/EventFilters'
import { EmptyState, Notice, Spinner, type NoticeMessage } from '../components/ui'
import { formatPrice } from '../lib/eventRules'
import { useNow } from '../lib/useNow'

export function EventsPage() {
  const { user } = useAuth()
  const now = useNow()
  const [events, setEvents] = useState<EventItem[] | null>(null)
  const [filters, setFilters] = useState<SearchFilters>({})
  const [notice, setNotice] = useState<NoticeMessage | null>(null)
  const [bookingId, setBookingId] = useState<number | null>(null)

  const load = useCallback(async (active: SearchFilters) => {
    try {
      const hasFilters = Object.values(active).some((value) => value && value.trim() !== '')
      setEvents(hasFilters ? await api.searchEvents(active) : await api.listEvents())
    } catch (error) {
      setEvents([])
      setNotice({ tone: 'error', text: error instanceof ApiError ? error.message : 'Could not load events.' })
    }
  }, [])

  useEffect(() => {
    void load(filters)
  }, [filters, load])

  async function handleBook(event: EventItem, tickets: number) {
    setBookingId(event.id)
    setNotice(null)
    try {
      const booking = await api.bookTickets(event.id, tickets)
      setNotice({
        tone: 'success',
        text: `Booked ${booking.tickets} ticket${booking.tickets > 1 ? 's' : ''} for ${event.name} — total ${formatPrice(booking.totalPrice)}.`,
      })
    } catch (error) {
      setNotice({ tone: 'error', text: error instanceof ApiError ? error.message : 'Booking failed. Please try again.' })
    } finally {
      setBookingId(null)
      void load(filters)
    }
  }

  return (
    <div className="space-y-6">
      <section>
        <p className="text-sm font-semibold text-indigo-600">Hi {user?.name.split(' ')[0]} 👋</p>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Upcoming events</h1>
        <p className="mt-1 text-slate-500">Pick an event, choose your tickets, and you&apos;re in.</p>
      </section>

      <EventFilters onSearch={setFilters} />
      <Notice notice={notice} onClose={() => setNotice(null)} />

      {events === null ? (
        <Spinner label="Loading events…" />
      ) : events.length === 0 ? (
        <EmptyState title="No events match your search" hint="Try different filters, or clear them to see everything." />
      ) : (
        <>
          <p className="text-sm text-slate-500">
            {events.length} event{events.length === 1 ? '' : 's'}
          </p>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => (
              <EventCard key={event.id} event={event} now={now} onBook={handleBook} busy={bookingId === event.id} />
            ))}
          </div>
        </>
      )}
    </div>
  )
}
