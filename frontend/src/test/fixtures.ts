import type { Booking, EventItem, WaitlistEntry } from '../api/types'

export const NOW = new Date('2030-01-01T10:00:00.000Z')

export function anEvent(overrides: Partial<EventItem> = {}): EventItem {
  return {
    id: 1,
    code: 'ROCK-2030',
    name: 'Rock Night',
    venue: 'NSCI Dome, Mumbai',
    category: 'concert',
    startsAt: '2030-03-15T19:30:00.000Z',
    price: 1499.5,
    seatsAvailable: 25,
    description: 'An evening of live rock.',
    ...overrides,
  }
}

export function aBooking(overrides: Partial<Booking> = {}): Booking {
  return {
    id: 7,
    userId: 2,
    tickets: 2,
    totalPrice: 2999,
    status: 'confirmed',
    bookedAt: '2029-12-30T09:00:00.000Z',
    cancelledAt: null,
    checkedInAt: null,
    event: { id: 1, code: 'ROCK-2030', name: 'Rock Night', venue: 'NSCI Dome, Mumbai', category: 'concert', startsAt: '2030-03-15T19:30:00.000Z' },
    ...overrides,
  }
}

export function aWaitlistEntry(overrides: Partial<WaitlistEntry> = {}): WaitlistEntry {
  return {
    id: 3,
    userId: 2,
    tickets: 2,
    status: 'waiting',
    position: 2,
    joinedAt: '2029-12-31T09:00:00.000Z',
    hold: null,
    event: { id: 1, code: 'ROCK-2030', name: 'Rock Night', venue: 'NSCI Dome, Mumbai', category: 'concert', startsAt: '2030-03-15T19:30:00.000Z' },
    ...overrides,
  }
}
