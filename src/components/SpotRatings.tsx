'use client';

import { useEffect, useState } from 'react';
import { addRating, fetchRatings } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { Page, Rating } from '@/types';

const messageOf = (err: unknown) => (err instanceof Error ? err.message : 'Something went wrong. Please try again.');

const when = (iso: string) =>
  new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

/** What visitors say about a spot, and the form to add to it. */
export default function SpotRatings({ spotId, average, onRated }: { spotId: string; average: number; onRated: () => void }) {
  const [list, setList] = useState<Page<Rating> | null>(null);
  const [page, setPage] = useState(1);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let current = true;
    fetchRatings(spotId)
      .then((first) => current && setList(first))
      .catch((err) => current && setError(messageOf(err)));
    return () => {
      current = false;
    };
  }, [spotId]);

  const showMore = async () => {
    setLoadingMore(true);
    setError('');
    try {
      const next = await fetchRatings(spotId, page + 1);
      setPage(page + 1);
      // A rating added meanwhile moves the pages along, so skip the ones already shown.
      setList((old) => {
        const seen = new Set(old?.items.map((r) => r.id));
        return { items: [...(old?.items ?? []), ...next.items.filter((r) => !seen.has(r.id))], has_more: next.has_more };
      });
    } catch (err) {
      setError(messageOf(err));
    } finally {
      setLoadingMore(false);
    }
  };

  const handleRated = async () => {
    onRated();
    try {
      setList(await fetchRatings(spotId));
      setPage(1);
      setError('');
    } catch (err) {
      setError(messageOf(err));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-black text-white">People&apos;s Comments & Ratings</h2>
          <p className="text-xs text-slate-400 mt-0.5">Been back? Rate it again. Only your newest rating counts.</p>
        </div>
        <div className="text-xs bg-amber-500/10 border border-amber-500/20 text-amber-400 px-3 py-1.5 rounded-full font-bold">
          Audience: ★ {average.toFixed(1)} / 5.0
        </div>
      </div>

      <RatingForm spotId={spotId} onRated={handleRated} />

      {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
      {!list && !error && <div className="h-24 bg-slate-900/50 animate-pulse rounded-2xl" />}
      {list?.items.length === 0 && (
        <div className="text-center py-10 bg-slate-900/40 rounded-2xl border border-slate-800 text-slate-400 text-sm">
          No ratings yet. Be the first!
        </div>
      )}
      {list && list.items.length > 0 && (
        <ul className="space-y-3">
          {list.items.map((r) => (
            <li
              key={r.id}
              className={`bg-slate-900/80 border border-slate-800 p-4 rounded-2xl flex flex-col gap-2 ${r.replaced_at ? 'opacity-60' : ''}`}
            >
              <div className="flex items-center justify-between gap-3">
                <span className="font-bold text-white text-sm">{r.user_name}</span>
                <span className="shrink-0 bg-amber-500/10 border border-amber-500/30 text-amber-400 font-extrabold text-xs px-2.5 py-1 rounded-lg">
                  ★ {r.score.toFixed(1)}
                </span>
              </div>
              <p className="text-slate-300 text-sm leading-relaxed break-words whitespace-pre-line">{r.comment}</p>
              <span className="text-[11px] text-slate-400">
                {when(r.created_at)}
                {r.replaced_at && ' · Earlier rating, no longer counted'}
              </span>
            </li>
          ))}
        </ul>
      )}
      {list?.has_more && (
        <button
          type="button"
          onClick={showMore}
          disabled={loadingMore}
          className="w-full py-3 bg-slate-900 border border-slate-800 hover:border-amber-500/50 text-white text-xs font-bold rounded-xl transition-all disabled:opacity-50"
        >
          {loadingMore ? 'Loading...' : 'Show older ratings'}
        </button>
      )}
    </div>
  );
}

function RatingForm({ spotId, onRated }: { spotId: string; onRated: () => void }) {
  const { user } = useAuth();
  const [score, setScore] = useState(4);
  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || busy) return;
    setBusy(true);
    setError('');
    try {
      await addRating(spotId, score, comment);
      setComment('');
      onRated();
    } catch (err) {
      setError(messageOf(err)); // the text stays, so nothing typed is lost
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-slate-900 border border-slate-800 p-5 rounded-2xl space-y-4 shadow-lg">
      <h3 className="text-sm font-bold text-white">{user ? `Rate it as ${user.username}` : 'Sign in at the top to rate this spot'}</h3>

      <div>
        <label htmlFor="rating-score" className="block text-xs text-slate-400 mb-1 font-medium">Your score, 0 to 5</label>
        <div className="flex items-center gap-3 bg-slate-950 border border-slate-800 px-3 py-2.5 rounded-xl">
          <input
            id="rating-score"
            type="range"
            min="0"
            max="5"
            step="0.5"
            value={score}
            onChange={(e) => setScore(parseFloat(e.target.value))}
            className="w-full accent-amber-500 h-2 bg-slate-800 rounded-lg cursor-pointer"
          />
          <span className="text-sm font-black text-amber-400 min-w-[3rem] text-right">★ {score.toFixed(1)}</span>
        </div>
      </div>

      <div>
        <label htmlFor="rating-comment" className="block text-xs text-slate-400 mb-1 font-medium">Comment</label>
        <textarea
          id="rating-comment"
          rows={3}
          required
          maxLength={2000}
          placeholder="How were the momo and the achar?"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-amber-500"
        />
      </div>

      {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
      <button
        type="submit"
        disabled={busy || !user}
        className="px-5 py-2.5 bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-slate-950 font-extrabold rounded-xl text-xs transition-all shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {busy ? 'Posting...' : 'Post rating'}
      </button>
    </form>
  );
}
