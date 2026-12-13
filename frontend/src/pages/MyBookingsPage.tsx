import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api, ApiError } from '../api/client'
import type { Booking } from '../api/types'
import { BookingCard } from '../components/BookingCard'
import { EmptyState, Notice, Spinner, type NoticeMessage } from '../components/ui'
import { formatPrice } from '../lib/eventRules'
import { useNow } from '../lib/useNow'

export function MyBookingsPage() {
  const now = useNow()
  const [bookings, setBookings] = useState<Booking[] | null>(null)
  const [notice, setNotice] = useState<NoticeMessage | null>(null)
  const [cancellingId, setCancellingId] = useState<number | null>(null)

  const load = useCallback(async () => {
    try {
      setBookings(await api.myBookings())
    } catch (error) {
      setBookings([])
      setNotice({ tone: 'error', text: error instanceof ApiError ? error.message : 'Could not load your bookings.' })
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  async function handleCancel(booking: Booking) {
    if (!window.confirm(`Cancel your ${booking.tickets} ticket(s) for ${booking.event.name}?`)) return
    setCancellingId(booking.id)
    try {
      await api.cancelBooking(booking.id)
      setNotice({ tone: 'success', text: `Booking for ${booking.event.name} cancelled. Your seats have been released.` })
    } catch (error) {
      setNotice({ tone: 'error', text: error instanceof ApiError ? error.message : 'Cancellation failed.' })
    } finally {
      setCancellingId(null)
      void load()
    }
  }

  const confirmed = bookings?.filter((b) => b.status === 'confirmed') ?? []
  const spent = confirmed.reduce((sum, b) => sum + b.totalPrice, 0)

  return (
    <div className="space-y-6">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">My Bookings</h1>
          <p className="mt-1 text-slate-500">Cancel any confirmed booking up until the event starts.</p>
        </div>
        {bookings && bookings.length > 0 && (
          <div className="flex gap-3">
            <Stat label="Active bookings" value={String(confirmed.length)} />
            <Stat label="Total spent" value={formatPrice(spent)} />
          </div>
        )}
      </section>

      <Notice notice={notice} onClose={() => setNotice(null)} />

      {bookings === null ? (
        <Spinner label="Loading your bookings…" />
      ) : bookings.length === 0 ? (
        <div className="space-y-4">
          <EmptyState title="You haven't booked anything yet" hint="Your tickets will show up here." />
          <p className="text-center">
            <Link to="/" className="font-semibold text-indigo-600 hover:underline">
              Browse upcoming events →
            </Link>
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => (
            <BookingCard key={booking.id} booking={booking} now={now} onCancel={handleCancel} busy={cancellingId === booking.id} />
          ))}
        </div>
      )}
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-white px-4 py-2 shadow-sm ring-1 ring-slate-200">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="text-lg font-bold text-slate-900">{value}</p>
    </div>
  )
}
