export type Role = 'user' | 'admin'

export interface User {
  id: number
  name: string
  email: string
  role: Role
}

export const EVENT_CATEGORIES = ['concert', 'conference', 'sports', 'theatre', 'comedy', 'festival', 'workshop', 'other'] as const
export type EventCategory = (typeof EVENT_CATEGORIES)[number]

export interface EventItem {
  id: number
  code: string
  name: string
  venue: string
  category: EventCategory
  startsAt: string
  price: number
  seatsAvailable: number
  description: string
}

export interface Booking {
  id: number
  userId: number
  tickets: number
  totalPrice: number
  status: 'confirmed' | 'cancelled'
  bookedAt: string
  cancelledAt: string | null
  /** When the ticket was scanned at the door, or null. */
  checkedInAt: string | null
  event: Pick<EventItem, 'id' | 'code' | 'name' | 'venue' | 'category' | 'startsAt'>
}

/** Seats reserved during checkout until `expiresAt`. */
export interface Hold {
  id: number
  userId: number
  tickets: number
  totalPrice: number
  status: 'active' | 'confirmed' | 'released' | 'expired'
  createdAt: string
  expiresAt: string
  bookingId: number | null
  event: Pick<EventItem, 'id' | 'code' | 'name' | 'venue' | 'category' | 'startsAt'>
}

/** A place in an event's waitlist. `offered` comes with a hold to complete the booking. */
export interface WaitlistEntry {
  id: number
  userId: number
  tickets: number
  status: 'waiting' | 'offered' | 'booked' | 'missed' | 'left'
  position: number | null
  joinedAt: string
  hold: { id: number; expiresAt: string } | null
  event: Pick<EventItem, 'id' | 'code' | 'name' | 'venue' | 'category' | 'startsAt'>
}
