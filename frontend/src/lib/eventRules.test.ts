import { aBooking, anEvent, NOW } from '../test/fixtures'
import { bookingAvailability, canCancel, formatPrice } from './eventRules'

describe('bookingAvailability', () => {
  it('allows booking an upcoming event with seats left', () => {
    expect(bookingAvailability(anEvent(), NOW)).toEqual({ canBook: true })
  })

  it('blocks a sold-out event', () => {
    expect(bookingAvailability(anEvent({ seatsAvailable: 0 }), NOW)).toEqual({ canBook: false, reason: 'Sold out' })
  })

  it('blocks an event that has started (start time inclusive)', () => {
    const event = anEvent({ startsAt: NOW.toISOString() })
    expect(bookingAvailability(event, NOW)).toEqual({ canBook: false, reason: 'Event started' })
  })
})

describe('canCancel', () => {
  it('is true for a confirmed booking whose event has not started', () => {
    expect(canCancel(aBooking(), NOW)).toBe(true)
  })

  it('is false for a booking that is already cancelled', () => {
    expect(canCancel(aBooking({ status: 'cancelled' }), NOW)).toBe(false)
  })

  it('is false once the event has started', () => {
    const booking = aBooking()
    expect(canCancel(booking, new Date(booking.event.startsAt))).toBe(false)
  })
})

describe('formatPrice', () => {
  it('formats rupees with grouping and keeps paise', () => {
    expect(formatPrice(1499.5)).toBe('₹1,499.50')
  })

  it('shows whole amounts without decimals', () => {
    expect(formatPrice(2000)).toBe('₹2,000')
  })

  it('shows "Free" for zero', () => {
    expect(formatPrice(0)).toBe('Free')
  })
})
