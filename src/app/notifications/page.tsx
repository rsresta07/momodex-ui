'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import NotificationSettings from '@/components/NotificationSettings';
import { fetchNotifications, markNotificationsRead } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { useNotifications } from '@/lib/notifications';
import { AppNotification, Page } from '@/types';

const when = (iso: string) =>
  new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

export default function NotificationsPage() {
  const { user } = useAuth();
  const { ready } = useNotifications();
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans pb-16">
      <Navbar />
      <main className="max-w-2xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <h1 className="text-3xl font-black text-white">Notifications</h1>
        {ready ? (
          <>
            <NotificationSettings />
            <List />
          </>
        ) : (
          <p className="text-sm text-slate-400">
            {user ? 'Notifications are not available right now.' : 'Sign in at the top to see your notifications.'}
          </p>
        )}
      </main>
    </div>
  );
}

function List() {
  const { arrivals, refresh } = useNotifications();
  const [list, setList] = useState<Page<AppNotification> | null>(null);
  const [page, setPage] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  // Seeing the list is reading it. The dots stay until the page is opened again.
  useEffect(() => {
    let current = true;
    fetchNotifications().then(
      (first) => {
        if (!current) return;
        setList(first);
        setPage(1);
        markNotificationsRead().then(refresh, () => {});
      },
      (err: Error) => current && setError(err.message),
    );
    return () => {
      current = false;
    };
  }, [arrivals, refresh]);

  const showMore = async () => {
    setBusy(true);
    try {
      const next = await fetchNotifications(page + 1);
      setPage(page + 1);
      setList((old) => {
        const seen = new Set(old?.items.map((n) => n.id));
        return { items: [...(old?.items ?? []), ...next.items.filter((n) => !seen.has(n.id))], has_more: next.has_more };
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load more.');
    } finally {
      setBusy(false);
    }
  };

  if (error) return <p role="alert" className="text-sm text-red-400">{error}</p>;
  if (!list) return <div className="h-40 bg-slate-900/50 animate-pulse rounded-2xl" />;
  if (list.items.length === 0) {
    return (
      <p className="text-center py-10 bg-slate-900/40 rounded-2xl border border-slate-800 text-slate-400 text-sm">Nothing yet.</p>
    );
  }
  return (
    <div className="space-y-3">
      <ul className="bg-slate-900 border border-slate-800 rounded-2xl divide-y divide-slate-800 overflow-hidden">
        {list.items.map((n) => (
          <li key={n.id}>
            <Link href={n.url} className="flex items-center gap-3 px-5 py-3 min-h-14 hover:bg-slate-800/60 transition-colors">
              <span className="min-w-0 flex-1">
                <span className={`block text-sm ${n.read_at ? 'text-slate-300' : 'font-bold text-white'}`}>{n.title}</span>
                <span className="block text-xs text-slate-400">{n.body}</span>
                <span className="block text-[11px] text-slate-400 mt-0.5">{when(n.created_at)}</span>
              </span>
              {!n.read_at && <span role="img" aria-label="New" className="w-2 h-2 shrink-0 rounded-full bg-amber-500" />}
            </Link>
          </li>
        ))}
      </ul>
      {list.has_more && (
        <button
          type="button"
          onClick={showMore}
          disabled={busy}
          className="w-full py-3 bg-slate-900 border border-slate-800 hover:border-amber-500/50 text-white text-xs font-bold rounded-xl transition-all disabled:opacity-50"
        >
          {busy ? 'Loading...' : 'Show older'}
        </button>
      )}
    </div>
  );
}
