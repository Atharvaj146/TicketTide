import { DatabaseSync } from 'node:sqlite';
import { describe, expect, it } from 'vitest';
import { applySchema } from '../src/db/database.js';

describe('database schema', () => {
  it('adds the check-in column to a bookings table created by an earlier version', () => {
    const db = new DatabaseSync(':memory:');
    db.exec(`CREATE TABLE bookings (
               id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL, event_id INTEGER NOT NULL,
               tickets INTEGER NOT NULL, total_price_cents INTEGER NOT NULL, status TEXT NOT NULL,
               booked_at TEXT NOT NULL, cancelled_at TEXT)`);

    applySchema(db);
    applySchema(db); // safe to run again on every start

    const columns = (db.prepare('PRAGMA table_info(bookings)').all() as { name: string }[]).map((c) => c.name);
    expect(columns).toContain('checked_in_at');
  });
});
