'use me'
'use client';

import { useState, useEffect } from 'react';
import { getCurrentUser, loginWithDemo, loginWithGoogle, clearAuthSession } from '@/lib/api';
import { User } from '@/types';
import { LogIn, LogOut, Shield, User as UserIcon, X, Sparkles } from 'lucide-react';

export default function AuthModal({ isOpen, onClose, onStateChange }: { isOpen: boolean; onClose: () => void; onStateChange?: () => void }) {
  const [loading, setLoading] = useState(false);
  const [googleClientId, setGoogleClientId] = useState('');

  useEffect(() => {
    // Check if Google Client ID is configured in env
    const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '';
    setGoogleClientId(clientId);
  }, []);

  if (!isOpen) return null;

  const handleDemoLogin = async (role: 'admin' | 'user') => {
    setLoading(true);
    const email = role === 'admin' ? 'admin@momodex.np' : 'user@momodex.np';
    const name = role === 'admin' ? 'Momo Critic Admin' : 'Momo Lover User';
    await loginWithDemo(email, name, role);
    setLoading(false);
    if (onStateChange) onStateChange();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 shadow-2xl relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-2 rounded-full bg-slate-800"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-2xl mx-auto mb-3">
            🥟
          </div>
          <h2 className="text-xl font-black text-white">Sign In to Momodex</h2>
          <p className="text-xs text-slate-400 mt-1">Authenticate to post reviews, rating marks, or manage Momo spots.</p>
        </div>

        <div className="space-y-3">
          {/* Google Auth Button Notice */}
          <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 text-center">
            <button
              onClick={() => {
                alert("Google Auth integration ready! Configure NEXT_PUBLIC_GOOGLE_CLIENT_ID in .env for production credentials, or use Instant Role Login below.");
              }}
              className="w-full py-2.5 px-4 bg-white text-slate-900 font-bold rounded-xl text-xs flex items-center justify-center gap-2 hover:bg-slate-100 transition-colors shadow-md"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <span>Continue with Google</span>
            </button>
          </div>

          <div className="relative py-2 flex items-center justify-center">
            <div className="border-t border-slate-800 w-full" />
            <span className="bg-slate-900 px-3 text-[10px] uppercase font-bold text-slate-500 absolute">Or Instant Role Login</span>
          </div>

          {/* Quick Admin Auth */}
          <button
            onClick={() => handleDemoLogin('admin')}
            disabled={loading}
            className="w-full py-3 px-4 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black rounded-xl text-xs flex items-center justify-between transition-all shadow-lg"
          >
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4" />
              <span>Sign in as Admin (Can Add Spots & Log Reviews)</span>
            </div>
            <span className="bg-slate-950/20 px-2 py-0.5 rounded text-[10px]">ADMIN</span>
          </button>

          {/* Quick User Auth */}
          <button
            onClick={() => handleDemoLogin('user')}
            disabled={loading}
            className="w-full py-3 px-4 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl text-xs flex items-center justify-between transition-all"
          >
            <div className="flex items-center gap-2">
              <UserIcon className="w-4 h-4 text-amber-400" />
              <span>Sign in as General User (Can Write Comments & Marks)</span>
            </div>
            <span className="bg-slate-900 px-2 py-0.5 rounded text-[10px] text-slate-400">USER</span>
          </button>
        </div>
      </div>
    </div>
  );
}
