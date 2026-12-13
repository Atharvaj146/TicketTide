import type { Database } from '../db/database.js';

export type Role = 'user' | 'admin';

export interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
}

export interface UserWithPassword extends User {
  passwordHash: string;
}

interface UserRow {
  id: number;
  name: string;
  email: string;
  role: Role;
  password_hash: string;
}

const toUser = (row: UserRow): UserWithPassword => ({
  id: row.id,
  name: row.name,
  email: row.email,
  role: row.role,
  passwordHash: row.password_hash,
});

/** Persistence for users. Knows SQL, knows nothing about HTTP or hashing. */
export class UserRepository {
  constructor(private readonly db: Database) {}

  findByEmail(email: string): UserWithPassword | undefined {
    const row = this.db.prepare('SELECT * FROM users WHERE email = ?').get(email) as UserRow | undefined;
    return row && toUser(row);
  }

  findById(id: number): UserWithPassword | undefined {
    const row = this.db.prepare('SELECT * FROM users WHERE id = ?').get(id) as UserRow | undefined;
    return row && toUser(row);
  }

  create(data: { name: string; email: string; passwordHash: string; role: Role; createdAt: Date }): User {
    const result = this.db
      .prepare('INSERT INTO users (name, email, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?)')
      .run(data.name, data.email, data.passwordHash, data.role, data.createdAt.toISOString());
    return { id: Number(result.lastInsertRowid), name: data.name, email: data.email, role: data.role };
  }
}
