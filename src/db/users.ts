import type { Database } from 'sql.js';

export type UserRow = {
  id: number;
  username: string;
  email: string;
  password_hash: string;
  password_salt: string;
  high_score: number;
};

export type CreateUserInput = {
  username: string;
  email: string;
  passwordHash: string;
  passwordSalt: string;
};

export type CreateUserError = 'email_taken' | 'username_taken' | 'unknown';

function rowToUser(row: any): UserRow {
  return {
    id: Number(row.id),
    username: String(row.username),
    email: String(row.email),
    password_hash: String(row.password_hash),
    password_salt: String(row.password_salt),
    high_score: Number(row.high_score),
  };
}

export function findByEmail(db: Database, email: string): UserRow | null {
  const stmt = db.prepare(
    'SELECT id, username, email, password_hash, password_salt, high_score FROM users WHERE email = ? LIMIT 1',
  );
  try {
    stmt.bind([email]);
    if (!stmt.step()) return null;
    return rowToUser(stmt.getAsObject());
  } finally {
    stmt.free();
  }
}

export function findByUsername(db: Database, username: string): UserRow | null {
  const stmt = db.prepare(
    'SELECT id, username, email, password_hash, password_salt, high_score FROM users WHERE username = ? LIMIT 1',
  );
  try {
    stmt.bind([username]);
    if (!stmt.step()) return null;
    return rowToUser(stmt.getAsObject());
  } finally {
    stmt.free();
  }
}

export function findById(db: Database, id: number): UserRow | null {
  const stmt = db.prepare(
    'SELECT id, username, email, password_hash, password_salt, high_score FROM users WHERE id = ? LIMIT 1',
  );
  try {
    stmt.bind([id]);
    if (!stmt.step()) return null;
    return rowToUser(stmt.getAsObject());
  } finally {
    stmt.free();
  }
}

export type CreateUserResult =
  | { ok: true; user: UserRow }
  | { ok: false; error: CreateUserError };

export function createUser(db: Database, input: CreateUserInput): CreateUserResult {
  if (findByEmail(db, input.email)) return { ok: false, error: 'email_taken' };
  if (findByUsername(db, input.username)) return { ok: false, error: 'username_taken' };

  const stmt = db.prepare(
    'INSERT INTO users (username, email, password_hash, password_salt, high_score, created_at) VALUES (?, ?, ?, ?, 0, ?)',
  );
  try {
    stmt.bind([input.username, input.email, input.passwordHash, input.passwordSalt, Date.now()]);
    stmt.step();
  } catch (e) {
    const msg = String((e as Error).message || '');
    if (msg.includes('users.email')) return { ok: false, error: 'email_taken' };
    if (msg.includes('users.username')) return { ok: false, error: 'username_taken' };
    return { ok: false, error: 'unknown' };
  } finally {
    stmt.free();
  }

  const created = findByEmail(db, input.email);
  if (!created) return { ok: false, error: 'unknown' };
  return { ok: true, user: created };
}

export function updateHighScore(db: Database, userId: number, score: number): number {
  const stmt = db.prepare('UPDATE users SET high_score = MAX(high_score, ?) WHERE id = ?');
  try {
    stmt.bind([score, userId]);
    stmt.step();
  } finally {
    stmt.free();
  }
  const updated = findById(db, userId);
  return updated ? updated.high_score : score;
}
