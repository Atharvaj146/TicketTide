import type { Database } from './database.js';

/**
 * Runs `work` inside a write transaction, committing on success and rolling
 * back on any thrown error, so a rejected booking never changes seat counts.
 * A nested call runs inside the outer transaction and commits or rolls back with it.
 */
export function inTransaction<T>(db: Database, work: () => T): T {
  // Already inside a transaction: join it, so services can compose their operations.
  if (db.isTransaction) return work();
  db.exec('BEGIN IMMEDIATE');
  try {
    const result = work();
    db.exec('COMMIT');
    return result;
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}
