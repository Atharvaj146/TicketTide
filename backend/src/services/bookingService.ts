import type { Database } from '../db/database.js';
import { inTransaction } from '../db/transaction.js';
import { BusinessRuleError, ConflictError, ForbiddenError, NotFoundError } from '../errors.js';
import type { Booking, BookingRepository } from '../repositories/bookingRepository.js';
import type { EventRepository } from '../repositories/eventRepository.js';

/** An event counts as started from its start time onwards. */
function assertNotStarted(startsAt: string, now: Date, message: string): void {
  if (new Date(startsAt) <= now) throw new BusinessRuleError('EVENT_STARTED', message);
}

/** Booking and cancellation rules. Seat changes and booking writes happen in one transaction. */
export class BookingService {
  constructor(
    private readonly db: Database,
    private readonly events: EventRepository,
    private readonly bookings: BookingRepository,
    private readonly now: () => Date,
  ) {}

  /**
   * Books `tickets` seats for the user. `tickets` is already validated as a
   * whole number >= 1; here we enforce the rules that depend on the event.
   */
  book(userId: number, eventId: number, tickets: number): Booking {
    return inTransaction(this.db, () => {
      const event = this.events.findById(eventId);
      if (!event) throw new NotFoundError('Event');

      const now = this.now();
      assertNotStarted(event.startsAt, now, 'This event has already started and can no longer be booked.');
      if (tickets > event.seatsAvailable) {
        throw new BusinessRuleError(
          'NOT_ENOUGH_SEATS',
          event.seatsAvailable === 0
            ? 'This event is sold out.'
            : `Only ${event.seatsAvailable} seat(s) are available for this event.`,
        );
      }

      this.events.adjustSeats(eventId, -tickets);
      // Price is captured now, so later price changes do not affect this booking.
      const totalPrice = Math.round(event.price * 100 * tickets) / 100;
      return this.bookings.create({ userId, eventId, tickets, totalPrice, bookedAt: now });
    });
  }

  listForUser(userId: number): Booking[] {
    return this.bookings.findByUser(userId);
  }

  /** Cancels a booking: owner only, before the event starts, only once, and not after check-in. */
  cancel(userId: number, bookingId: number): Booking {
    return inTransaction(this.db, () => {
      const booking = this.bookings.findById(bookingId);
      if (!booking) throw new NotFoundError('Booking');
      if (booking.userId !== userId) throw new ForbiddenError('You can only cancel your own bookings.');
      if (booking.status === 'cancelled') {
        throw new ConflictError('ALREADY_CANCELLED', 'This booking has already been cancelled.');
      }
      if (booking.checkedInAt) {
        throw new ConflictError('ALREADY_CHECKED_IN', 'This ticket has already been used at the door, so it cannot be cancelled.');
      }

      const now = this.now();
      assertNotStarted(booking.event.startsAt, now, 'This event has already started, so the booking cannot be cancelled.');

      this.bookings.markCancelled(bookingId, now);
      this.events.adjustSeats(booking.event.id, booking.tickets);
      return this.bookings.findById(bookingId)!;
    });
  }
}
