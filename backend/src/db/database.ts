import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

export type Database = DatabaseSync;

/**
 * Schema for the booking system. Money is stored as integer cents so totals
 * are exact; dates are ISO-8601 UTC strings so they sort lexicographically.
 */
const SCHEMA = `
  CREATE TABLE IF NOT EXISTS users (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    name          TEXT    NOT NULL,
    email         TEXT    NOT NULL UNIQUE COLLATE NOCASE,
    password_hash TEXT    NOT NULL,
    role          TEXT    NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
    created_at    TEXT    NOT NULL
  );

  CREATE TABLE IF NOT EXISTS events (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    code            TEXT    NOT NULL UNIQUE COLLATE NOCASE,
    name            TEXT    NOT NULL,
    venue           TEXT    NOT NULL,
    category        TEXT    NOT NULL,
    starts_at       TEXT    NOT NULL,
    price_cents     INTEGER NOT NULL CHECK (price_cents >= 0),
    seats_available INTEGER NOT NULL CHECK (seats_available >= 0),
    description     TEXT    NOT NULL DEFAULT ''
  );

  CREATE TABLE IF NOT EXISTS bookings (
    id                INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id           INTEGER NOT NULL REFERENCES users(id),
    event_id          INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    tickets           INTEGER NOT NULL CHECK (tickets >= 1),
    total_price_cents INTEGER NOT NULL,
    status            TEXT    NOT NULL CHECK (status IN ('confirmed', 'cancelled')),
    booked_at         TEXT    NOT NULL,
    cancelled_at      TEXT,
    checked_in_at     TEXT
  );

  -- A hold reserves seats during checkout. Its seats are taken off sale when it
  -- is created and returned if it is released or expires unconfirmed.
  CREATE TABLE IF NOT EXISTS holds (
    id                INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id           INTEGER NOT NULL REFERENCES users(id),
    event_id          INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    tickets           INTEGER NOT NULL CHECK (tickets >= 1),
    total_price_cents INTEGER NOT NULL,
    status            TEXT    NOT NULL CHECK (status IN ('active', 'confirmed', 'released', 'expired')),
    created_at        TEXT    NOT NULL,
    expires_at        TEXT    NOT NULL,
    booking_id        INTEGER REFERENCES bookings(id)
  );

  -- A place in an event's queue. Once seats are offered, the entry points at
  -- the hold, and the hold's status says whether the offer was booked or missed.
  CREATE TABLE IF NOT EXISTS waitlist (
    id        INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id   INTEGER NOT NULL REFERENCES users(id),
    event_id  INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    tickets   INTEGER NOT NULL CHECK (tickets >= 1),
    status    TEXT    NOT NULL CHECK (status IN ('waiting', 'offered', 'left')),
    joined_at TEXT    NOT NULL,
    hold_id   INTEGER REFERENCES holds(id) ON DELETE SET NULL
  );

  CREATE INDEX IF NOT EXISTS idx_events_starts_at ON events(starts_at);
  CREATE INDEX IF NOT EXISTS idx_waitlist_event_status ON waitlist(event_id, status);
  CREATE INDEX IF NOT EXISTS idx_bookings_user ON bookings(user_id);
  CREATE INDEX IF NOT EXISTS idx_holds_status_expiry ON holds(status, expires_at);
`;

/** Columns added after a table was first released, so existing database files are upgraded in place. */
const ADDED_COLUMNS = [{ table: 'bookings', column: 'checked_in_at', definition: 'TEXT' }];

/** Creates missing tables and indexes and adds missing columns. Safe to run on every start. */
export function applySchema(db: Database): void {
  db.exec(SCHEMA);
  for (const { table, column, definition } of ADDED_COLUMNS) {
    const columns = db.prepare(`PRAGMA table_info(${table})`).all() as { name: string }[];
    if (!columns.some((c) => c.name === column)) db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
  }
}

/** Opens (or creates) the SQLite database at `path` and applies the schema. */
export function createDatabase(path: string): Database {
  if (path !== ':memory:') mkdirSync(dirname(path), { recursive: true });
  const db = new DatabaseSync(path);
  db.exec('PRAGMA foreign_keys = ON;');
  applySchema(db);
  return db;
}
