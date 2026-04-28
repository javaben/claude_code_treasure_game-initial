import type { ReactNode } from 'react';
import { useAuth } from '../auth/AuthContext';
import { Splash } from './Splash';

export function AuthGate({ children }: { children: ReactNode }) {
  const { status } = useAuth();
  if (status === 'initializing') return <Splash />;
  return <>{children}</>;
}
