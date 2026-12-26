'use client';

import Link from 'next/link';
import { Bell } from 'lucide-react';
import { useNotifications } from '@/lib/notifications';

/** Opens the list. Hidden while the server cannot send notifications. */
export default function NotificationBell() {
  const { ready, unread } = useNotifications();
  if (!ready) return null;
  return (
    <Link
      href="/notifications"
      aria-label={unread ? `Notifications, ${unread} new` : 'Notifications'}
      className="relative p-2 text-slate-400 hover:text-white hover:bg-slate-900 rounded-xl transition-colors"
    >
      <Bell className="w-5 h-5" />
      {unread > 0 && (
        <span className="absolute -top-0.5 -right-0.5 min-w-[1.125rem] h-[1.125rem] px-1 rounded-full bg-amber-500 text-slate-950 text-[11px] font-black leading-[1.125rem] text-center">
          {unread > 9 ? '9+' : unread}
        </span>
      )}
    </Link>
  );
}
