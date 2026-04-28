export type AuthErrorKind =
  | 'email_taken'
  | 'username_taken'
  | 'invalid_credentials'
  | 'invalid_input'
  | 'storage'
  | 'unknown';

export type AuthError = { kind: AuthErrorKind; message?: string };

export type Result<T, E = AuthError> =
  | { ok: true; value: T }
  | { ok: false; error: E };

export const ok = <T>(value: T): Result<T, never> => ({ ok: true, value });
export const err = <E>(error: E): Result<never, E> => ({ ok: false, error });
