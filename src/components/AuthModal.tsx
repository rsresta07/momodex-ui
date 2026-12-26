'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Script from 'next/script';
import { X } from 'lucide-react';
import { fetchGoogleClientId, loginWithGoogle } from '@/lib/api';
import { useAuth } from '@/lib/auth';

interface GoogleId {
  initialize: (options: {
    client_id: string;
    callback: (response: { credential?: string }) => void;
  }) => void;
  renderButton: (parent: HTMLElement, options: Record<string, string | number>) => void;
}

declare global {
  interface Window {
    google?: { accounts?: { id?: GoogleId } };
  }
}

const GOOGLE_SCRIPT = 'https://accounts.google.com/gsi/client';

const messageOf = (err: unknown, fallback: string) =>
  err instanceof Error && err.message ? err.message : fallback;

export default function AuthModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  if (!isOpen) return null;

  // The navbar's backdrop blur would trap a fixed element inside it, so the modal goes on the body.
  return createPortal(
    <div className="fixed inset-0 z-[1100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="sign-in-title"
        className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto"
      >
        <button
          onClick={onClose}
          aria-label="Close"
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-2 rounded-full bg-slate-800"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-2xl mx-auto mb-3">
            🥟
          </div>
          <h2 id="sign-in-title" className="text-xl font-black text-white">Sign In to Momodex</h2>
          <p className="text-xs text-slate-400 mt-1">Rate momo spots and leave comments.</p>
        </div>

        <GoogleSignIn onDone={onClose} />
      </div>
    </div>,
    document.body
  );
}

function GoogleSignIn({ onDone }: { onDone: () => void }) {
  const { setUser } = useAuth();
  const holder = useRef<HTMLDivElement>(null);
  const done = useRef(onDone);
  const [clientId, setClientId] = useState<string | null>(null);
  const [configError, setConfigError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [ready, setReady] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    done.current = onDone;
  }, [onDone]);

  useEffect(() => {
    let current = true;
    fetchGoogleClientId()
      .then((id) => current && setClientId(id))
      .catch((err) => current && setConfigError(messageOf(err, 'Cannot reach the server.')));
    return () => {
      current = false;
    };
  }, [attempt]);

  useEffect(() => {
    const id = window.google?.accounts?.id;
    if (!ready || !clientId || !id || !holder.current) return;
    id.initialize({
      client_id: clientId,
      callback: async ({ credential }) => {
        if (!credential) return;
        setError('');
        setSigningIn(true);
        try {
          setUser(await loginWithGoogle(credential));
          done.current();
        } catch (err) {
          setError(messageOf(err, 'Google sign-in did not work. Please try again.'));
          setSigningIn(false);
        }
      },
    });
    holder.current.replaceChildren();
    id.renderButton(holder.current, {
      theme: 'filled_black',
      size: 'large',
      text: 'continue_with',
      shape: 'rectangular',
      width: Math.min(320, holder.current.clientWidth || 320),
    });
  }, [ready, clientId, setUser]);

  if (configError) {
    return (
      <div className="space-y-3 text-center">
        <p role="alert" className="text-sm text-red-400">{configError}</p>
        <button
          type="button"
          onClick={() => {
            setConfigError('');
            setAttempt((n) => n + 1);
          }}
          className="px-4 py-2.5 bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 font-extrabold rounded-xl text-sm"
        >
          Try again
        </button>
      </div>
    );
  }

  if (clientId === null) {
    return (
      <div className="space-y-2">
        <div className="h-11 rounded-xl bg-slate-800 animate-pulse" />
        <p className="text-xs text-slate-400 text-center">Waking the server. This can take up to a minute.</p>
      </div>
    );
  }

  if (!clientId) {
    return (
      <div role="alert" className="space-y-2 text-sm text-center">
        <p className="font-bold text-white">Google sign-in is not set up yet.</p>
        <p className="text-slate-400">
          Add <code className="text-slate-200">GOOGLE_CLIENT_ID</code> to the API&apos;s{' '}
          <code className="text-slate-200">.env</code> file and restart the API.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <Script
        src={GOOGLE_SCRIPT}
        onReady={() => setReady(true)}
        onError={() => setError('Could not load Google sign-in. Check your connection, then reload.')}
      />
      <div
        ref={holder}
        className={`min-h-11 flex justify-center ${signingIn ? 'opacity-50 pointer-events-none' : ''}`}
      />
      {signingIn && <p className="text-sm text-slate-400 text-center">Signing you in...</p>}
      {error && <p role="alert" className="text-sm text-red-400 text-center">{error}</p>}
      <p className="text-xs text-slate-400 text-center">
        New here? The same button creates your account. We only get your name, email and photo from Google.
      </p>
    </div>
  );
}
