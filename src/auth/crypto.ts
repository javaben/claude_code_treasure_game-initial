// Theatrical password hashing: SHA-256 + per-user salt via Web Crypto.
// The DB blob is exfiltrable from devtools — this is shape-correct, not secure.
// Replace with PBKDF2/Argon2 or move to a real backend before treating as auth.

const SALT_BYTES = 16;

function bytesToHex(bytes: Uint8Array): string {
  let out = '';
  for (let i = 0; i < bytes.length; i++) out += bytes[i].toString(16).padStart(2, '0');
  return out;
}

export function generateSalt(): string {
  const buf = new Uint8Array(SALT_BYTES);
  crypto.getRandomValues(buf);
  return bytesToHex(buf);
}

export async function hashPassword(plain: string, saltHex: string): Promise<string> {
  const enc = new TextEncoder();
  const data = enc.encode(saltHex + ':' + plain);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return bytesToHex(new Uint8Array(digest));
}

export async function verifyPassword(plain: string, saltHex: string, expectedHash: string): Promise<boolean> {
  const actual = await hashPassword(plain, saltHex);
  if (actual.length !== expectedHash.length) return false;
  let diff = 0;
  for (let i = 0; i < actual.length; i++) diff |= actual.charCodeAt(i) ^ expectedHash.charCodeAt(i);
  return diff === 0;
}
