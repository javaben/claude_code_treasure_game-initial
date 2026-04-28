import type { Database } from 'sql.js';

export const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  password_salt TEXT NOT NULL,
  high_score INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS sessions (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at INTEGER NOT NULL
);
`;

const TARGET_USER_VERSION = 1;

export function applyMigrations(db: Database): void {
  const result = db.exec('PRAGMA user_version');
  const current = result[0] ? Number(result[0].values[0][0]) : 0;
  if (current >= TARGET_USER_VERSION) return;
  db.exec(`PRAGMA user_version = ${TARGET_USER_VERSION}`);
}
