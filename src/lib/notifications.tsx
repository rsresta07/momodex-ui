'use client';

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { fetchUnreadCount, getPushConfig, markNotificationsRead } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { syncPush } from '@/lib/push';

const UNREAD_EVERY_MS = 5 * 60_000;

interface NotificationsState {
  /** Someone is signed in and the server can send. Until then nothing about notifications is shown. */
  ready: boolean;
  unread: number;
  /** Changes when a new notification arrives, so an open list can reload. */
  arrivals: number;
  refresh: () => void;
}

const NotificationsContext = createContext<NotificationsState>({ ready: false, unread: 0, arrivals: 0, refresh: () => {} });

export const useNotifications = () => useContext(NotificationsContext);

export function NotificationsProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const userId = user?.id;
  const [readyFor, setReadyFor] = useState<string | null>(null);
  const [unread, setUnread] = useState(0);
  const [arrivals, setArrivals] = useState(0);
  const ready = !!userId && readyFor === userId;

  const refresh = useCallback(() => {
    fetchUnreadCount().then(setUnread, () => {}); // offline: the old count stays
  }, []);

  // The one service worker; it shows notifications and caches nothing.
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' }).catch((err) => console.warn('Service worker:', err));
    }
  }, []);

  useEffect(() => {
    if (!userId) return;
    let current = true;
    getPushConfig().then(
      ({ enabled }) => current && enabled && setReadyFor(userId),
      () => {},
    );
    return () => {
      current = false;
    };
  }, [userId]);

  useEffect(() => {
    if (!ready) return;

    // A tapped notification opens ?nid=…: mark it read and clean the address.
    const url = new URL(window.location.href);
    const nid = url.searchParams.get('nid');
    if (nid) {
      url.searchParams.delete('nid');
      window.history.replaceState(window.history.state, '', url.pathname + url.search + url.hash);
      markNotificationsRead(nid).then(refresh, () => {});
    } else {
      refresh();
    }

    const onMessage = (e: MessageEvent) => {
      if (e.data?.type === 'PUSH_RECEIVED') {
        refresh();
        setArrivals((n) => n + 1);
      }
      if (e.data?.type === 'PUSH_SUBSCRIPTION_CHANGE') void syncPush(true);
    };
    const onVisible = () => {
      if (document.visibilityState !== 'visible') return;
      refresh();
      void syncPush();
    };
    const timer = window.setInterval(refresh, UNREAD_EVERY_MS);
    navigator.serviceWorker?.addEventListener('message', onMessage);
    document.addEventListener('visibilitychange', onVisible);
    void syncPush();
    return () => {
      window.clearInterval(timer);
      navigator.serviceWorker?.removeEventListener('message', onMessage);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [ready, refresh]);

  return (
    <NotificationsContext value={{ ready, unread: ready ? unread : 0, arrivals, refresh }}>{children}</NotificationsContext>
  );
}
