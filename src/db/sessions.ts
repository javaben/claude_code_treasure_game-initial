import type { Database } from 'sql.js';

export type SessionUser = {
  id: number;
  username: string;
  email: string;
  high_score: number;
};

export function getSession(db: Database): SessionUser | null {
  const stmt = db.prepare(
    'SELECT u.id, u.username, u.email, u.high_score FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.id = 1',
  );
  try {
    if (!stmt.step()) return null;
    const row = stmt.getAsObject();
    return {
      id: Number(row.id),
      username: String(row.username),
      email: String(row.email),
      high_score: Number(row.high_score),
    };
  } finally {
    stmt.free();
  }
}

export function setSession(db: Database, userId: number): void {
  const stmt = db.prepare(
    'INSERT OR REPLACE INTO sessions (id, user_id, created_at) VALUES (1, ?, ?)',
  );
  try {
    stmt.bind([userId, Date.now()]);
    stmt.step();
  } finally {
    stmt.free();
  }
}

export function clearSession(db: Database): void {
  db.exec('DELETE FROM sessions WHERE id = 1');
}
