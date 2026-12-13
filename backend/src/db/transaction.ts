import type { Database } from './database.js';

/**
 * Runs `work` inside a write transaction, committing on success and rolling
 * back on any thrown error, so a rejected booking never changes seat counts.
 */
export function inTransaction<T>(db: Database, work: () => T): T {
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
