import type { Database } from '../db/database.js';
import type { BookingEventSummary } from './bookingRepository.js';

/** `offered` becomes `booked` or `missed` once its hold is confirmed, released or expires. */
export type WaitlistStatus = 'waiting' | 'offered' | 'booked' | 'missed' | 'left';

export interface WaitlistEntry {
  id: number;
  userId: number;
  tickets: number;
  status: WaitlistStatus;
  /** Place in the queue, counting from 1, while waiting. */
  position: number | null;
  joinedAt: string;
  hold: { id: number; expiresAt: string } | null;
  event: BookingEventSummary;
}

export interface OfferCandidate {
  id: number;
  userId: number;
  eventId: number;
  tickets: number;
}

interface WaitlistRow {
  id: number;
  user_id: number;
  tickets: number;
  status: 'waiting' | 'offered' | 'left';
  joined_at: string;
  hold_id: number | null;
  hold_status: string | null;
  hold_expires_at: string | null;
  position: number | null;
  event_id: number;
  event_code: string;
  event_name: string;
  event_venue: string;
  event_category: string;
  event_starts_at: string;
}

// Queue order is insertion order, so `id` decides who is first.
const SELECT_ENTRY = `
  SELECT w.*, h.status AS hold_status, h.expires_at AS hold_expires_at,
         CASE WHEN w.status = 'waiting' THEN
           (SELECT COUNT(*) FROM waitlist o WHERE o.event_id = w.event_id AND o.status = 'waiting' AND o.id <= w.id)
         END AS position,
         e.code AS event_code, e.name AS event_name, e.venue AS event_venue,
         e.category AS event_category, e.starts_at AS event_starts_at
  FROM waitlist w
  JOIN events e ON e.id = w.event_id
  LEFT JOIN holds h ON h.id = w.hold_id`;

function statusOf(row: WaitlistRow): WaitlistStatus {
  if (row.status !== 'offered') return row.status;
  if (row.hold_status === 'active') return 'offered';
  return row.hold_status === 'confirmed' ? 'booked' : 'missed';
}

const toEntry = (row: WaitlistRow): WaitlistEntry => ({
  id: row.id,
  userId: row.user_id,
  tickets: row.tickets,
  status: statusOf(row),
  position: row.position,
  joinedAt: row.joined_at,
  hold: row.hold_id && row.hold_expires_at ? { id: row.hold_id, expiresAt: row.hold_expires_at } : null,
  event: {
    id: row.event_id,
    code: row.event_code,
    name: row.event_name,
    venue: row.event_venue,
    category: row.event_category,
    startsAt: row.event_starts_at,
  },
});

export class WaitlistRepository {
  constructor(private readonly db: Database) {}

  findById(id: number): WaitlistEntry | undefined {
    const row = this.db.prepare(`${SELECT_ENTRY} WHERE w.id = ?`).get(id) as WaitlistRow | undefined;
    return row && toEntry(row);
  }

  /** A user's entries, newest first. */
  findByUser(userId: number): WaitlistEntry[] {
    const rows = this.db
      .prepare(`${SELECT_ENTRY} WHERE w.user_id = ? ORDER BY w.id DESC`)
      .all(userId) as unknown as WaitlistRow[];
    return rows.map(toEntry);
  }

  /** The user's entry for the event that is still waiting or holds a live offer. */
  findOpen(userId: number, eventId: number): WaitlistEntry | undefined {
    const row = this.db
      .prepare(
        `${SELECT_ENTRY} WHERE w.user_id = ? AND w.event_id = ?
           AND (w.status = 'waiting' OR (w.status = 'offered' AND h.status = 'active'))`,
      )
      .get(userId, eventId) as WaitlistRow | undefined;
    return row && toEntry(row);
  }

  /**
   * Waiting entries, in queue order, for events that have not started and
   * currently have enough free seats for them.
   */
  findOfferable(now: Date): OfferCandidate[] {
    return this.db
      .prepare(
        `SELECT w.id, w.user_id AS userId, w.event_id AS eventId, w.tickets
         FROM waitlist w JOIN events e ON e.id = w.event_id
         WHERE w.status = 'waiting' AND e.starts_at > ? AND e.seats_available >= w.tickets
         ORDER BY w.id`,
      )
      .all(now.toISOString()) as unknown as OfferCandidate[];
  }

  create(data: { userId: number; eventId: number; tickets: number; joinedAt: Date }): WaitlistEntry {
    const result = this.db
      .prepare("INSERT INTO waitlist (user_id, event_id, tickets, status, joined_at) VALUES (?, ?, ?, 'waiting', ?)")
      .run(data.userId, data.eventId, data.tickets, data.joinedAt.toISOString());
    return this.findById(Number(result.lastInsertRowid))!;
  }

  markOffered(id: number, holdId: number): void {
    this.db.prepare("UPDATE waitlist SET status = 'offered', hold_id = ? WHERE id = ? AND status = 'waiting'").run(holdId, id);
  }

  markLeft(id: number): void {
    this.db.prepare("UPDATE waitlist SET status = 'left' WHERE id = ? AND status = 'waiting'").run(id);
  }
}
