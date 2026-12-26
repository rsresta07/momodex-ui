'use client';

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { fetchMe, logout } from '@/lib/api';
import { forgetDevice } from '@/lib/push';
import { User } from '@/types';

interface AuthState {
  user: User | null;
  setUser: (user: User | null) => void;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

/** Holds the signed-in user for the whole app. The session itself is a cookie scripts cannot read. */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    let current = true;
    fetchMe().then((me) => {
      // A slow answer must not undo a sign-in that happened meanwhile.
      if (current && me) setUser(me);
    });
    return () => {
      current = false;
    };
  }, []);

  const signOut = useCallback(async () => {
    await forgetDevice(); // needs the session, so it goes first
    if (await logout()) setUser(null);
  }, []);

  return <AuthContext value={{ user, setUser, signOut }}>{children}</AuthContext>;
}

export function useAuth(): AuthState {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error('useAuth needs AuthProvider');
  return auth;
}
