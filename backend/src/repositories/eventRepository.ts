import type { Database } from '../db/database.js';
import type { EventCategory } from '../validation/eventSchemas.js';

export interface Event {
  id: number;
  code: string;
  name: string;
  venue: string;
  category: EventCategory;
  startsAt: string;
  /** Ticket price in major units (e.g. rupees); stored as integer cents. */
  price: number;
  seatsAvailable: number;
  description: string;
}

export interface EventData {
  code: string;
  name: string;
  venue: string;
  category: EventCategory;
  startsAt: Date;
  price: number;
  seatsAvailable: number;
  description: string;
}

export interface EventFilters {
  name?: string;
  venue?: string;
  category?: EventCategory;
  /** Only events starting strictly after this instant (i.e. "now") are returned. */
  startingAfter: Date;
  from?: Date;
  to?: Date;
  minPrice?: number;
  maxPrice?: number;
}

interface EventRow {
  id: number;
  code: string;
  name: string;
  venue: string;
  category: EventCategory;
  starts_at: string;
  price_cents: number;
  seats_available: number;
  description: string;
}

export const toCents = (amount: number) => Math.round(amount * 100);
export const fromCents = (cents: number) => cents / 100;

const toEvent = (row: EventRow): Event => ({
  id: row.id,
  code: row.code,
  name: row.name,
  venue: row.venue,
  category: row.category,
  startsAt: row.starts_at,
  price: fromCents(row.price_cents),
  seatsAvailable: row.seats_available,
  description: row.description,
});

/** Persistence for events. All SQL for the events table lives here. */
export class EventRepository {
  constructor(private readonly db: Database) {}

  findById(id: number): Event | undefined {
    const row = this.db.prepare('SELECT * FROM events WHERE id = ?').get(id) as EventRow | undefined;
    return row && toEvent(row);
  }

  /** Case-insensitive lookup (the column is COLLATE NOCASE). */
  findByCode(code: string): Event | undefined {
    const row = this.db.prepare('SELECT * FROM events WHERE code = ?').get(code) as EventRow | undefined;
    return row && toEvent(row);
  }

  create(data: EventData): Event {
    const result = this.db
      .prepare(
        `INSERT INTO events (code, name, venue, category, starts_at, price_cents, seats_available, description)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        data.code,
        data.name,
        data.venue,
        data.category,
        data.startsAt.toISOString(),
        toCents(data.price),
        data.seatsAvailable,
        data.description,
      );
    return this.findById(Number(result.lastInsertRowid))!;
  }

  update(id: number, data: EventData): Event {
    this.db
      .prepare(
        `UPDATE events SET code = ?, name = ?, venue = ?, category = ?, starts_at = ?,
           price_cents = ?, seats_available = ?, description = ?
         WHERE id = ?`,
      )
      .run(
        data.code,
        data.name,
        data.venue,
        data.category,
        data.startsAt.toISOString(),
        toCents(data.price),
        data.seatsAvailable,
        data.description,
        id,
      );
    return this.findById(id)!;
  }

  delete(id: number): boolean {
    return Number(this.db.prepare('DELETE FROM events WHERE id = ?').run(id).changes) > 0;
  }

  /** Adjusts seats by `delta` (negative to take seats). Returns false if that would go below zero. */
  adjustSeats(id: number, delta: number): boolean {
    const result = this.db
      .prepare('UPDATE events SET seats_available = seats_available + ? WHERE id = ? AND seats_available + ? >= 0')
      .run(delta, id, delta);
    return Number(result.changes) > 0;
  }

  /** Returns upcoming events matching every given filter, soonest first. */
  search(filters: EventFilters): Event[] {
    const clauses = ['starts_at > ?'];
    const params: Array<string | number> = [filters.startingAfter.toISOString()];

    if (filters.name) {
      clauses.push('instr(lower(name), lower(?)) > 0');
      params.push(filters.name);
    }
    if (filters.venue) {
      clauses.push('instr(lower(venue), lower(?)) > 0');
      params.push(filters.venue);
    }
    if (filters.category) {
      clauses.push('category = ?');
      params.push(filters.category);
    }
    if (filters.from) {
      clauses.push('starts_at >= ?');
      params.push(filters.from.toISOString());
    }
    if (filters.to) {
      clauses.push('starts_at <= ?');
      params.push(filters.to.toISOString());
    }
    if (filters.minPrice !== undefined) {
      clauses.push('price_cents >= ?');
      params.push(toCents(filters.minPrice));
    }
    if (filters.maxPrice !== undefined) {
      clauses.push('price_cents <= ?');
      params.push(toCents(filters.maxPrice));
    }

    const sql = `SELECT * FROM events WHERE ${clauses.join(' AND ')} ORDER BY starts_at ASC, id ASC`;
    return (this.db.prepare(sql).all(...params) as unknown as EventRow[]).map(toEvent);
  }
}
