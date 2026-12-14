import type { Database } from '../db/database.js';
import type { BookingEventSummary } from './bookingRepository.js';
import { fromCents, toCents } from './eventRepository.js';

export type HoldStatus = 'active' | 'confirmed' | 'released' | 'expired';

export interface Hold {
  id: number;
  userId: number;
  tickets: number;
  totalPrice: number;
  status: HoldStatus;
  createdAt: string;
  expiresAt: string;
  bookingId: number | null;
  event: BookingEventSummary;
}

interface HoldRow {
  id: number;
  user_id: number;
  tickets: number;
  total_price_cents: number;
  status: HoldStatus;
  created_at: string;
  expires_at: string;
  booking_id: number | null;
  event_id: number;
  event_code: string;
  event_name: string;
  event_venue: string;
  event_category: string;
  event_starts_at: string;
}

const SELECT_WITH_EVENT = `
  SELECT h.*, e.code AS event_code, e.name AS event_name, e.venue AS event_venue,
         e.category AS event_category, e.starts_at AS event_starts_at
  FROM holds h JOIN events e ON e.id = h.event_id`;

const toHold = (row: HoldRow): Hold => ({
  id: row.id,
  userId: row.user_id,
  tickets: row.tickets,
  totalPrice: fromCents(row.total_price_cents),
  status: row.status,
  createdAt: row.created_at,
  expiresAt: row.expires_at,
  bookingId: row.booking_id,
  event: {
    id: row.event_id,
    code: row.event_code,
    name: row.event_name,
    venue: row.event_venue,
    category: row.event_category,
    startsAt: row.event_starts_at,
  },
});

export class HoldRepository {
  constructor(private readonly db: Database) {}

  findById(id: number): Hold | undefined {
    const row = this.db.prepare(`${SELECT_WITH_EVENT} WHERE h.id = ?`).get(id) as HoldRow | undefined;
    return row && toHold(row);
  }

  findActive(userId: number, eventId: number): Hold | undefined {
    const row = this.db
      .prepare(`${SELECT_WITH_EVENT} WHERE h.user_id = ? AND h.event_id = ? AND h.status = 'active'`)
      .get(userId, eventId) as HoldRow | undefined;
    return row && toHold(row);
  }

  /** Active holds whose time ran out at or before `now`. */
  findExpired(now: Date): { id: number; eventId: number; tickets: number }[] {
    return this.db
      .prepare("SELECT id, event_id AS eventId, tickets FROM holds WHERE status = 'active' AND expires_at <= ?")
      .all(now.toISOString()) as unknown as { id: number; eventId: number; tickets: number }[];
  }

  create(data: {
    userId: number;
    eventId: number;
    tickets: number;
    totalPrice: number;
    createdAt: Date;
    expiresAt: Date;
  }): Hold {
    const result = this.db
      .prepare(
        `INSERT INTO holds (user_id, event_id, tickets, total_price_cents, status, created_at, expires_at)
         VALUES (?, ?, ?, ?, 'active', ?, ?)`,
      )
      .run(
        data.userId,
        data.eventId,
        data.tickets,
        toCents(data.totalPrice),
        data.createdAt.toISOString(),
        data.expiresAt.toISOString(),
      );
    return this.findById(Number(result.lastInsertRowid))!;
  }

  /** Moves an active hold to its final status. Returns false if it was no longer active. */
  close(id: number, status: Exclude<HoldStatus, 'active'>, bookingId: number | null = null): boolean {
    const result = this.db
      .prepare("UPDATE holds SET status = ?, booking_id = ? WHERE id = ? AND status = 'active'")
      .run(status, bookingId, id);
    return Number(result.changes) > 0;
  }
}
