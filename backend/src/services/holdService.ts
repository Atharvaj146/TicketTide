import type { Database } from '../db/database.js';
import { inTransaction } from '../db/transaction.js';
import { BusinessRuleError, ConflictError, ForbiddenError, NotFoundError } from '../errors.js';
import type { Booking, BookingRepository } from '../repositories/bookingRepository.js';
import type { EventRepository } from '../repositories/eventRepository.js';
import type { Hold, HoldRepository } from '../repositories/holdRepository.js';

export const HOLD_MINUTES = 10;

/**
 * Seat holds for checkout. Creating a hold takes the seats off sale at once;
 * confirming turns it into a booking; releasing or expiring puts the seats back.
 * Expiry is lazy: `releaseExpired` runs before any read or write that depends on it.
 */
export class HoldService {
  constructor(
    private readonly db: Database,
    private readonly events: EventRepository,
    private readonly holds: HoldRepository,
    private readonly bookings: BookingRepository,
    private readonly now: () => Date,
    private readonly holdMinutes = HOLD_MINUTES,
  ) {}

  /** Returns the seats of every timed-out hold. Cheap when nothing has expired. */
  releaseExpired(): number {
    const now = this.now();
    if (this.holds.findExpired(now).length === 0) return 0;
    return inTransaction(this.db, () => {
      const expired = this.holds.findExpired(now);
      for (const hold of expired) {
        if (this.holds.close(hold.id, 'expired')) this.events.adjustSeats(hold.eventId, hold.tickets);
      }
      return expired.length;
    });
  }

  /** Reserves seats for `minutes` (10 by default), never past the event start. */
  create(userId: number, eventId: number, tickets: number, minutes = this.holdMinutes): Hold {
    this.releaseExpired();
    return inTransaction(this.db, () => {
      const event = this.events.findById(eventId);
      if (!event) throw new NotFoundError('Event');

      const now = this.now();
      if (new Date(event.startsAt) <= now) {
        throw new BusinessRuleError('EVENT_STARTED', 'This event has already started and can no longer be booked.');
      }

      // One hold per user per event: a new hold replaces the old one, so nobody can stack holds.
      const previous = this.holds.findActive(userId, eventId);
      if (previous && this.holds.close(previous.id, 'released')) this.events.adjustSeats(eventId, previous.tickets);

      const available = previous ? event.seatsAvailable + previous.tickets : event.seatsAvailable;
      if (tickets > available) {
        throw new BusinessRuleError(
          'NOT_ENOUGH_SEATS',
          available === 0 ? 'This event is sold out.' : `Only ${available} seat(s) are available for this event.`,
        );
      }

      this.events.adjustSeats(eventId, -tickets);
      const timeout = new Date(now.getTime() + minutes * 60_000);
      const startsAt = new Date(event.startsAt);
      return this.holds.create({
        userId,
        eventId,
        tickets,
        totalPrice: Math.round(event.price * 100 * tickets) / 100,
        createdAt: now,
        // A hold never outlives the start of the event.
        expiresAt: timeout < startsAt ? timeout : startsAt,
      });
    });
  }

  get(userId: number, holdId: number): Hold {
    this.releaseExpired();
    return this.ownedHold(userId, holdId);
  }

  /** Turns an active hold into a confirmed booking. The seats were already taken when it was created. */
  confirm(userId: number, holdId: number): Booking {
    this.releaseExpired();
    return inTransaction(this.db, () => {
      const hold = this.activeHold(userId, holdId);
      const booking = this.bookings.create({
        userId,
        eventId: hold.event.id,
        tickets: hold.tickets,
        totalPrice: hold.totalPrice,
        bookedAt: this.now(),
      });
      this.holds.close(hold.id, 'confirmed', booking.id);
      return booking;
    });
  }

  release(userId: number, holdId: number): Hold {
    this.releaseExpired();
    return inTransaction(this.db, () => {
      const hold = this.activeHold(userId, holdId);
      this.holds.close(hold.id, 'released');
      this.events.adjustSeats(hold.event.id, hold.tickets);
      return this.holds.findById(hold.id)!;
    });
  }

  private ownedHold(userId: number, holdId: number): Hold {
    const hold = this.holds.findById(holdId);
    if (!hold) throw new NotFoundError('Hold');
    if (hold.userId !== userId) throw new ForbiddenError('This hold belongs to another user.');
    return hold;
  }

  private activeHold(userId: number, holdId: number): Hold {
    const hold = this.ownedHold(userId, holdId);
    if (hold.status === 'expired') {
      throw new ConflictError('HOLD_EXPIRED', 'Your hold has expired and the seats were released. Please start again.');
    }
    if (hold.status !== 'active') throw new ConflictError('HOLD_NOT_ACTIVE', `This hold is already ${hold.status}.`);
    return hold;
  }
}
