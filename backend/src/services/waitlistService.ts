import type { Database } from '../db/database.js';
import { inTransaction } from '../db/transaction.js';
import { BusinessRuleError, ConflictError, ForbiddenError, NotFoundError } from '../errors.js';
import type { EventRepository } from '../repositories/eventRepository.js';
import type { WaitlistEntry, WaitlistRepository } from '../repositories/waitlistRepository.js';
import type { HoldService } from './holdService.js';

/** How long someone has to complete a booking once seats are offered to them. */
export const OFFER_MINUTES = 30;

/**
 * Event waitlists. People queue when an event cannot sell the seats they need.
 * `offerFreedSeats` gives free seats to the earliest entry that fits, as a hold;
 * the hold then decides whether the offer ends as booked or missed.
 */
export class WaitlistService {
  constructor(
    private readonly db: Database,
    private readonly events: EventRepository,
    private readonly waitlist: WaitlistRepository,
    private readonly holds: HoldService,
    private readonly now: () => Date,
    private readonly offerMinutes = OFFER_MINUTES,
  ) {}

  join(userId: number, eventId: number, tickets: number): WaitlistEntry {
    return inTransaction(this.db, () => {
      const event = this.events.findById(eventId);
      if (!event) throw new NotFoundError('Event');

      const now = this.now();
      if (new Date(event.startsAt) <= now) {
        throw new BusinessRuleError('EVENT_STARTED', 'This event has already started.');
      }
      if (tickets <= event.seatsAvailable) {
        throw new BusinessRuleError('SEATS_AVAILABLE', `${event.seatsAvailable} seat(s) are available, so you can book now.`);
      }
      if (this.waitlist.findOpen(userId, eventId)) {
        throw new ConflictError('ALREADY_ON_WAITLIST', 'You are already on the waitlist for this event.');
      }
      return this.waitlist.create({ userId, eventId, tickets, joinedAt: now });
    });
  }

  listForUser(userId: number): WaitlistEntry[] {
    return this.waitlist.findByUser(userId);
  }

  leave(userId: number, entryId: number): WaitlistEntry {
    return inTransaction(this.db, () => {
      const entry = this.waitlist.findById(entryId);
      if (!entry) throw new NotFoundError('Waitlist entry');
      if (entry.userId !== userId) throw new ForbiddenError('This waitlist entry belongs to another user.');
      if (entry.status !== 'waiting') {
        throw new ConflictError('NOT_WAITING', `You can only leave while waiting; this entry is ${entry.status}.`);
      }
      this.waitlist.markLeft(entryId);
      return this.waitlist.findById(entryId)!;
    });
  }

  /**
   * Offers free seats to waiting people, first come first served. Someone who
   * needs more seats than are free keeps their place, and the next person who
   * fits is offered instead. Returns how many offers were made.
   */
  offerFreedSeats(): number {
    const now = this.now();
    if (this.waitlist.findOfferable(now).length === 0) return 0;
    return inTransaction(this.db, () => {
      let offers = 0;
      for (const candidate of this.waitlist.findOfferable(now)) {
        // Seat counts change as offers are made, so check each candidate against the latest count.
        const event = this.events.findById(candidate.eventId);
        if (!event || candidate.tickets > event.seatsAvailable) continue;
        const hold = this.holds.create(candidate.userId, candidate.eventId, candidate.tickets, this.offerMinutes);
        this.waitlist.markOffered(candidate.id, hold.id);
        offers++;
      }
      return offers;
    });
  }
}
