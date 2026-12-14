import type { Booking, EventItem } from '../api/types'

/** Mirrors the backend rule: an event counts as started from its start time onwards. */
export const hasStarted = (startsAt: string, now: Date) => new Date(startsAt) <= now

export type Availability = { canBook: true } | { canBook: false; reason: 'Sold out' | 'Event started' }

export function bookingAvailability(event: EventItem, now: Date): Availability {
  if (hasStarted(event.startsAt, now)) return { canBook: false, reason: 'Event started' }
  if (event.seatsAvailable <= 0) return { canBook: false, reason: 'Sold out' }
  return { canBook: true }
}

export function canCancel(booking: Booking, now: Date): boolean {
  return booking.status === 'confirmed' && !booking.checkedInAt && !hasStarted(booking.event.startsAt, now)
}

const wholeRupees = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })
const withPaise = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 2 })

/** ₹2,000 for whole amounts, ₹1,499.50 when there are paise, "Free" for zero. */
export function formatPrice(amount: number): string {
  if (amount === 0) return 'Free'
  return Number.isInteger(amount) ? wholeRupees.format(amount) : withPaise.format(amount)
}

const dateTime = new Intl.DateTimeFormat('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' })

export const formatDateTime = (iso: string) => dateTime.format(new Date(iso))
