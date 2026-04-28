import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from 'react';
import { toast } from 'sonner';
import { getDb, persist, resetDb } from '../db/init';
import { IdbUnavailableError, flush } from '../db/idb';
import { createUser, findByEmail, updateHighScore } from '../db/users';
import { getSession, setSession, clearSession, type SessionUser } from '../db/sessions';
import { generateSalt, hashPassword, verifyPassword } from './crypto';
import { validateSignUp, validateSignIn, isEmpty, type SignUpInput, type SignInInput } from './validation';
import { ok, err, type AuthError, type Result } from './errors';

export type AuthStatus = 'initializing' | 'unauthenticated' | 'authenticated' | 'storage_error';

export type AuthUser = {
  id: number;
  username: string;
  email: string;
  highScore: number;
};

type AuthValue = {
  status: AuthStatus;
  user: AuthUser | null;
  signIn(input: SignInInput): Promise<Result<void, AuthError>>;
  signUp(input: SignUpInput): Promise<Result<void, AuthError>>;
  signOut(): Promise<void>;
  recordScore(score: number): Promise<void>;
  retryStorage(): void;
};

const AuthContext = createContext<AuthValue | null>(null);

function toAuthUser(s: SessionUser): AuthUser {
  return { id: s.id, username: s.username, email: s.email, highScore: s.high_score };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>('initializing');
  const [user, setUser] = useState<AuthUser | null>(null);
  const [retryToken, setRetryToken] = useState(0);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const db = await getDb();
        if (cancelled) return;
        const session = getSession(db);
        if (cancelled) return;
        if (session) {
          setUser(toAuthUser(session));
          setStatus('authenticated');
        } else {
          setStatus('unauthenticated');
        }
      } catch (e) {
        if (cancelled) return;
        if (e instanceof IdbUnavailableError) setStatus('storage_error');
        else {
          console.error('Auth init failed:', e);
          setStatus('storage_error');
        }
      }
    })();
    return () => { cancelled = true; };
  }, [retryToken]);

  const retryStorage = useCallback(() => {
    resetDb();
    setStatus('initializing');
    setRetryToken((t) => t + 1);
  }, []);

  const signUp = useCallback(async (input: SignUpInput): Promise<Result<void, AuthError>> => {
    const errors = validateSignUp(input);
    if (!isEmpty(errors)) return err({ kind: 'invalid_input' });

    try {
      const db = await getDb();
      const salt = generateSalt();
      const hash = await hashPassword(input.password, salt);
      const result = createUser(db, {
        username: input.username,
        email: input.email.toLowerCase(),
        passwordHash: hash,
        passwordSalt: salt,
      });
      if (!result.ok) {
        if (result.error === 'email_taken') return err({ kind: 'email_taken' });
        if (result.error === 'username_taken') return err({ kind: 'username_taken' });
        return err({ kind: 'unknown' });
      }
      setSession(db, result.user.id);
      await (persist(db, true) as Promise<void>);
      setUser(toAuthUser({
        id: result.user.id,
        username: result.user.username,
        email: result.user.email,
        high_score: result.user.high_score,
      }));
      setStatus('authenticated');
      toast.success('Account created');
      return ok(undefined);
    } catch (e) {
      console.error('signUp failed:', e);
      return err({ kind: 'storage' });
    }
  }, []);

  const signIn = useCallback(async (input: SignInInput): Promise<Result<void, AuthError>> => {
    const errors = validateSignIn(input);
    if (!isEmpty(errors)) return err({ kind: 'invalid_credentials' });

    try {
      const db = await getDb();
      const row = findByEmail(db, input.email.toLowerCase());
      if (!row) return err({ kind: 'invalid_credentials' });
      const valid = await verifyPassword(input.password, row.password_salt, row.password_hash);
      if (!valid) return err({ kind: 'invalid_credentials' });
      setSession(db, row.id);
      await (persist(db, true) as Promise<void>);
      setUser({
        id: row.id,
        username: row.username,
        email: row.email,
        highScore: row.high_score,
      });
      setStatus('authenticated');
      toast.success(`Welcome back, ${row.username}`);
      return ok(undefined);
    } catch (e) {
      console.error('signIn failed:', e);
      return err({ kind: 'storage' });
    }
  }, []);

  const signOut = useCallback(async (): Promise<void> => {
    try {
      const db = await getDb();
      clearSession(db);
      await (persist(db, true) as Promise<void>);
    } catch (e) {
      console.error('signOut failed:', e);
    }
    setUser(null);
    setStatus('unauthenticated');
  }, []);

  const recordScore = useCallback(async (score: number): Promise<void> => {
    if (!user) return;
    if (score <= user.highScore) return;
    try {
      const db = await getDb();
      const newBest = updateHighScore(db, user.id, score);
      persist(db);
      await flush();
      setUser({ ...user, highScore: newBest });
      if (newBest > user.highScore) toast.success(`New best: $${newBest}`);
    } catch (e) {
      console.error('recordScore failed:', e);
    }
  }, [user]);

  return (
    <AuthContext.Provider
      value={{ status, user, signIn, signUp, signOut, recordScore, retryStorage }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}
