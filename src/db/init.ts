import initSqlJs, { type Database } from 'sql.js';
import sqlWasmUrl from 'sql.js/dist/sql-wasm.wasm?url';
import { load, save, flush } from './idb';
import { SCHEMA_SQL, applyMigrations } from './schema';

let dbPromise: Promise<Database> | null = null;

export function getDb(): Promise<Database> {
  if (!dbPromise) dbPromise = bootstrap();
  return dbPromise;
}

export function resetDb(): void {
  dbPromise = null;
}

async function bootstrap(): Promise<Database> {
  const SQL = await initSqlJs({ locateFile: () => sqlWasmUrl });
  const bytes = await load();
  const db = bytes ? new SQL.Database(bytes) : new SQL.Database();
  db.exec(SCHEMA_SQL);
  applyMigrations(db);
  if (!bytes) {
    save(db.export());
    await flush();
  }
  return db;
}

export function persist(db: Database, immediate = false): Promise<void> | void {
  save(db.export());
  if (immediate) return flush();
}
