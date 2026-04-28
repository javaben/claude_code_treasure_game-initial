const DB_NAME = 'treasure-hunt';
const DB_VERSION = 1;
const STORE = 'kv';
const KEY = 'main';
const SAVE_DEBOUNCE_MS = 250;
const LOCK_NAME = 'treasure-db';

export class IdbUnavailableError extends Error {
  constructor(cause?: unknown) {
    super('IndexedDB is unavailable in this browser context.');
    this.name = 'IdbUnavailableError';
    if (cause) (this as any).cause = cause;
  }
}

let dbPromise: Promise<IDBDatabase> | null = null;
let pendingBytes: Uint8Array | null = null;
let saveTimer: ReturnType<typeof setTimeout> | null = null;
let inFlight: Promise<void> | null = null;

function openDb(): Promise<IDBDatabase> {
  if (!dbPromise) {
    dbPromise = new Promise<IDBDatabase>((resolve, reject) => {
      let req: IDBOpenDBRequest;
      try {
        req = indexedDB.open(DB_NAME, DB_VERSION);
      } catch (e) {
        reject(new IdbUnavailableError(e));
        return;
      }
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(new IdbUnavailableError(req.error));
      req.onblocked = () => reject(new IdbUnavailableError('open blocked'));
    });
  }
  return dbPromise;
}

export async function load(): Promise<Uint8Array | null> {
  const db = await openDb();
  return new Promise<Uint8Array | null>((resolve, reject) => {
    const tx = db.transaction(STORE, 'readonly');
    const req = tx.objectStore(STORE).get(KEY);
    req.onsuccess = () => {
      const record = req.result as { bytes: Uint8Array } | undefined;
      resolve(record ? record.bytes : null);
    };
    req.onerror = () => reject(new IdbUnavailableError(req.error));
  });
}

async function writeBytes(bytes: Uint8Array): Promise<void> {
  const db = await openDb();
  const run = async () => {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).put({ bytes, updatedAt: Date.now() }, KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(new IdbUnavailableError(tx.error));
      tx.onabort = () => reject(new IdbUnavailableError(tx.error));
    });
  };
  if (typeof navigator !== 'undefined' && navigator.locks?.request) {
    await navigator.locks.request(LOCK_NAME, { mode: 'exclusive' }, run);
  } else {
    await run();
  }
}

export function save(bytes: Uint8Array): void {
  pendingBytes = bytes;
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    saveTimer = null;
    void flush();
  }, SAVE_DEBOUNCE_MS);
}

export async function flush(): Promise<void> {
  if (saveTimer) {
    clearTimeout(saveTimer);
    saveTimer = null;
  }
  if (inFlight) await inFlight;
  if (!pendingBytes) return;
  const bytes = pendingBytes;
  pendingBytes = null;
  inFlight = writeBytes(bytes).finally(() => {
    inFlight = null;
  });
  await inFlight;
}

if (typeof window !== 'undefined') {
  window.addEventListener('beforeunload', () => {
    if (pendingBytes) void flush();
  });
}
