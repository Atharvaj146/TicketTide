import type { Database } from '../db/database.js';
import { fromCents, toCents } from './eventRepository.js';

export type BookingStatus = 'confirmed' | 'cancelled';

export interface BookingEventSummary {
  id: number;
  code: string;
  name: string;
  venue: string;
  category: string;
  startsAt: string;
}

export interface Booking {
  id: number;
  userId: number;
  tickets: number;
  totalPrice: number;
  status: BookingStatus;
  bookedAt: string;
  cancelledAt: string | null;
  /** When the ticket was scanned at the door, or null. */
  checkedInAt: string | null;
  event: BookingEventSummary;
}

interface BookingRow {
  id: number;
  user_id: number;
  tickets: number;
  total_price_cents: number;
  status: BookingStatus;
  booked_at: string;
  cancelled_at: string | null;
  checked_in_at: string | null;
  event_id: number;
  event_code: string;
  event_name: string;
  event_venue: string;
  event_category: string;
  event_starts_at: string;
}

const SELECT_WITH_EVENT = `
  SELECT b.*, e.code AS event_code, e.name AS event_name, e.venue AS event_venue,
         e.category AS event_category, e.starts_at AS event_starts_at
  FROM bookings b JOIN events e ON e.id = b.event_id`;

const toBooking = (row: BookingRow): Booking => ({
  id: row.id,
  userId: row.user_id,
  tickets: row.tickets,
  totalPrice: fromCents(row.total_price_cents),
  status: row.status,
  bookedAt: row.booked_at,
  cancelledAt: row.cancelled_at,
  checkedInAt: row.checked_in_at,
  event: {
    id: row.event_id,
    code: row.event_code,
    name: row.event_name,
    venue: row.event_venue,
    category: row.event_category,
    startsAt: row.event_starts_at,
  },
});

export class BookingRepository {
  constructor(private readonly db: Database) {}

  findById(id: number): Booking | undefined {
    const row = this.db.prepare(`${SELECT_WITH_EVENT} WHERE b.id = ?`).get(id) as BookingRow | undefined;
    return row && toBooking(row);
  }

  /** A user's bookings, newest first. */
  findByUser(userId: number): Booking[] {
    const rows = this.db
      .prepare(`${SELECT_WITH_EVENT} WHERE b.user_id = ? ORDER BY b.booked_at DESC, b.id DESC`)
      .all(userId) as unknown as BookingRow[];
    return rows.map(toBooking);
  }

  create(data: { userId: number; eventId: number; tickets: number; totalPrice: number; bookedAt: Date }): Booking {
    const result = this.db
      .prepare(
        `INSERT INTO bookings (user_id, event_id, tickets, total_price_cents, status, booked_at)
         VALUES (?, ?, ?, ?, 'confirmed', ?)`,
      )
      .run(data.userId, data.eventId, data.tickets, toCents(data.totalPrice), data.bookedAt.toISOString());
    return this.findById(Number(result.lastInsertRowid))!;
  }

  /** Records the door scan. Returns false if the booking was not confirmed or was already checked in. */
  markCheckedIn(id: number, checkedInAt: Date): boolean {
    const result = this.db
      .prepare("UPDATE bookings SET checked_in_at = ? WHERE id = ? AND status = 'confirmed' AND checked_in_at IS NULL")
      .run(checkedInAt.toISOString(), id);
    return Number(result.changes) > 0;
  }

  /** Flips a confirmed booking to cancelled. Returns false if it was not confirmed. */
  markCancelled(id: number, cancelledAt: Date): boolean {
    const result = this.db
      .prepare("UPDATE bookings SET status = 'cancelled', cancelled_at = ? WHERE id = ? AND status = 'confirmed'")
      .run(cancelledAt.toISOString(), id);
    return Number(result.changes) > 0;
  }
}
