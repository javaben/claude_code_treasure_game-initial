import { useState } from 'react';
import { Button } from './ui/button';
import { useAuth } from '../auth/AuthContext';
import { AuthDialog } from './AuthDialog';

export function UserMenu() {
  const { status, user, signOut, retryStorage } = useAuth();
  const [authOpen, setAuthOpen] = useState(false);

  if (status === 'storage_error') {
    return (
      <div className="flex items-center gap-3 bg-white/80 backdrop-blur-sm rounded-lg border border-amber-300 px-3 py-2 shadow-sm">
        <span className="text-amber-800 text-sm">⚠️ Playing offline · scores won't save</span>
        <Button
          size="sm"
          variant="outline"
          onClick={retryStorage}
          className="border-amber-400 text-amber-800 hover:bg-amber-50"
        >
          Retry
        </Button>
      </div>
    );
  }

  if (status === 'authenticated' && user) {
    return (
      <div className="flex items-center gap-3 bg-white/80 backdrop-blur-sm rounded-lg border border-amber-300 px-3 py-2 shadow-sm">
        <div className="flex flex-col leading-tight">
          <span className="text-amber-900 text-sm">👤 {user.username}</span>
          <span className="text-amber-700 text-xs">Best: ${user.highScore}</span>
        </div>
        <Button
          size="sm"
          variant="outline"
          onClick={() => void signOut()}
          className="border-amber-400 text-amber-800 hover:bg-amber-50"
        >
          Sign out
        </Button>
      </div>
    );
  }

  return (
    <>
      <div className="flex items-center gap-3 bg-white/80 backdrop-blur-sm rounded-lg border border-amber-300 px-3 py-2 shadow-sm">
        <span className="text-amber-800 text-sm">Playing as guest</span>
        <Button
          size="sm"
          variant="outline"
          onClick={() => setAuthOpen(true)}
          className="border-amber-400 text-amber-800 hover:bg-amber-50"
        >
          Sign in
        </Button>
      </div>
      <AuthDialog open={authOpen} onOpenChange={setAuthOpen} />
    </>
  );
}
