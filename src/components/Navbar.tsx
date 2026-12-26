'use client';

import { useState } from 'react';
import Link from 'next/link';
import { UtensilsCrossed, Plus, LogIn, LogOut, Shield, User as UserIcon } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import AuthModal from './AuthModal';
import NotificationBell from './NotificationBell';

export default function Navbar() {
  const { user, signOut } = useAuth();
  const [authModalOpen, setAuthModalOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-slate-950/80 backdrop-blur-md border-b border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-500 to-orange-600 flex items-center justify-center text-xl shadow-lg shadow-amber-500/20 group-hover:scale-105 transition-transform">
            🥟
          </div>
          <div className="flex flex-col">
            <span className="text-xl font-black tracking-tight text-white group-hover:text-amber-400 transition-colors">
              MOMODEX
            </span>
            <span className="text-[10px] font-bold text-amber-500 tracking-widest uppercase -mt-1">
              NEPAL ONE BITE
            </span>
          </div>
        </Link>

        <nav className="flex items-center gap-1 sm:gap-4">
          <Link
            href="/spots"
            aria-label="Momo Spots"
            className="text-xs font-semibold text-slate-300 hover:text-white px-3 py-2 rounded-xl hover:bg-slate-900 transition-colors flex items-center gap-1.5"
          >
            <UtensilsCrossed className="w-4 h-4 text-amber-400" />
            <span className="hidden sm:inline">Momo Spots</span>
          </Link>

          {/* The API also refuses anyone who is not an admin */}
          {user?.role === 'admin' && (
          <Link
            href="/spots/new"
            aria-label="Add Spot"
            className="text-xs font-extrabold text-slate-950 bg-gradient-to-r from-amber-400 to-orange-400 hover:from-amber-300 hover:to-orange-300 px-3.5 py-2 rounded-xl transition-all shadow-md shadow-amber-500/20 flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span className="hidden sm:inline">Add Spot</span>
          </Link>
          )}

          {/* User Auth Section */}
          {user ? (
            <div className="flex items-center gap-1 sm:gap-2 pl-1 sm:pl-2 border-l border-slate-800">
              <NotificationBell />
              <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 px-2 sm:px-3 py-1.5 rounded-xl">
                {user.avatar_url ? (
                  <img src={user.avatar_url} alt={user.username} referrerPolicy="no-referrer" className="w-5 h-5 rounded-full" />
                ) : user.role === 'admin' ? (
                  <Shield className="w-4 h-4 text-amber-400" />
                ) : (
                  <UserIcon className="w-4 h-4 text-slate-400" />
                )}
                <span className="text-xs font-bold text-white max-w-[100px] truncate hidden sm:inline">{user.username}</span>
                <span className={`hidden sm:inline text-[10px] font-black px-1.5 py-0.5 rounded uppercase ${
                  user.role === 'admin' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' : 'bg-slate-800 text-slate-400'
                }`}>
                  {user.role}
                </span>
              </div>

              <button
                onClick={signOut}
                title="Sign Out"
                aria-label="Sign out"
                className="p-2 text-slate-400 hover:text-white hover:bg-slate-900 rounded-xl transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => setAuthModalOpen(true)}
              className="text-xs font-bold bg-slate-900 border border-slate-800 hover:border-amber-500/50 text-white px-3.5 py-2 rounded-xl transition-all flex items-center gap-1.5"
            >
              <LogIn className="w-4 h-4 text-amber-400" />
              <span>Sign In</span>
            </button>
          )}
        </nav>
      </div>

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
      />
    </header>
  );
}
