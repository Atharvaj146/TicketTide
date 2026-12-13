import { ConflictError, NotFoundError, ValidationError } from '../errors.js';
import type { Event, EventData, EventRepository } from '../repositories/eventRepository.js';
import type { EventCreateInput, EventSearchInput, EventUpdateInput } from '../validation/eventSchemas.js';

/** Business rules for managing and finding events. */
export class EventService {
  constructor(
    private readonly events: EventRepository,
    private readonly now: () => Date,
  ) {}

  listUpcoming(): Event[] {
    return this.events.search({ startingAfter: this.now() });
  }

  search(filters: EventSearchInput): Event[] {
    return this.events.search({ ...filters, startingAfter: this.now() });
  }

  getById(id: number): Event {
    const event = this.events.findById(id);
    if (!event) throw new NotFoundError('Event');
    return event;
  }

  create(input: EventCreateInput): Event {
    this.assertInFuture(input.startsAt);
    this.assertCodeAvailable(input.code);
    return this.events.create(input);
  }

  /** Applies a partial update; unspecified fields keep their current values. */
  update(id: number, changes: EventUpdateInput): Event {
    const current = this.getById(id);
    if (changes.startsAt) this.assertInFuture(changes.startsAt);
    if (changes.code) this.assertCodeAvailable(changes.code, id);

    const next: EventData = {
      code: changes.code ?? current.code,
      name: changes.name ?? current.name,
      venue: changes.venue ?? current.venue,
      category: changes.category ?? current.category,
      startsAt: changes.startsAt ?? new Date(current.startsAt),
      price: changes.price ?? current.price,
      seatsAvailable: changes.seatsAvailable ?? current.seatsAvailable,
      description: changes.description ?? current.description,
    };
    return this.events.update(id, next);
  }

  delete(id: number): void {
    if (!this.events.delete(id)) throw new NotFoundError('Event');
  }

  addSeats(id: number, seats: number): Event {
    this.getById(id);
    this.events.adjustSeats(id, seats);
    return this.getById(id);
  }

  private assertInFuture(startsAt: Date): void {
    if (startsAt <= this.now()) {
      throw new ValidationError('startsAt: The event must start in the future', [
        { field: 'startsAt', message: 'The event must start in the future' },
      ]);
    }
  }

  /** Event codes are unique, ignoring case. `exceptId` lets an event keep its own code. */
  private assertCodeAvailable(code: string, exceptId?: number): void {
    const existing = this.events.findByCode(code);
    if (existing && existing.id !== exceptId) {
      throw new ConflictError('DUPLICATE_EVENT_CODE', `An event with code "${existing.code}" already exists.`);
    }
  }
}
