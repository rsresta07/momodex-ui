'use me'
'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Navbar from '@/components/Navbar';
import AddReviewUpdateModal from '@/components/AddReviewUpdateModal';
import { fetchSpotById } from '@/lib/api';
import { MomoSpot } from '@/types';
import { MapPin, ArrowLeft, RefreshCw, Calendar, Tag, History } from 'lucide-react';
import Link from 'next/link';

export default function SpotDetailPage() {
  const params = useParams();
  const spotId = params.id as string;
  const [spot, setSpot] = useState<MomoSpot | null>(null);
  const [loading, setLoading] = useState(true);
  const [updateModalOpen, setUpdateModalOpen] = useState(false);

  const loadSpot = async () => {
    if (!spotId) return;
    setLoading(true);
    const data = await fetchSpotById(spotId);
    setSpot(data);
    setLoading(false);
  };

  useEffect(() => {
    loadSpot();
  }, [spotId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 font-sans">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 py-16 text-center animate-pulse text-slate-500">
          Loading Momo Spot Details & Review Timeline...
        </div>
      </div>
    );
  }

  if (!spot) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 font-sans">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 py-16 text-center text-slate-400">
          <h1 className="text-2xl font-bold mb-4">Spot Not Found</h1>
          <Link href="/" className="text-amber-400 underline text-sm">Return Home</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans pb-16">
      <Navbar />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link href="/" className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-amber-400 mb-6 transition-colors font-medium">
          <ArrowLeft className="w-4 h-4" /> Back to Spots
        </Link>

        {/* Spot Banner Header (Without Image) */}
        <div className="rounded-3xl bg-slate-900 border border-slate-800 p-6 sm:p-8 shadow-2xl mb-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <div className="inline-block px-3 py-1 bg-amber-500/10 border border-amber-500/30 text-amber-400 font-bold text-xs rounded-full mb-2">
                {spot.specialty_type || 'Momo Specialty'}
              </div>
              <h1 className="text-3xl sm:text-4xl font-black text-white">{spot.name}</h1>
              <div className="flex items-center gap-2 text-slate-400 text-xs mt-2">
                <MapPin className="w-4 h-4 text-amber-500" />
                <span>{spot.address}, {spot.city}</span>
              </div>
            </div>

            {/* Dual Score Cards: Admin Critic Score vs Audience Score */}
            <div className="flex items-center gap-3 shrink-0">
              {/* Admin Critic Score */}
              <div className="bg-slate-950 border border-slate-800 p-4 rounded-2xl flex items-center gap-3 shadow-xl">
                <div className="bg-emerald-500 text-white font-black text-2xl px-3.5 py-1.5 rounded-xl shadow-lg">
                  ★ {(spot.official_score || 0).toFixed(1)}
                </div>
                <div>
                  <div className="text-[10px] text-amber-400 font-extrabold uppercase tracking-widest">CRITIC SCORE</div>
                  <div className="text-[11px] text-slate-400 font-medium">Admin Rating (0-5)</div>
                </div>
              </div>

              {/* Audience Rating */}
              <div className="bg-slate-950 border border-slate-800 p-4 rounded-2xl flex items-center gap-3 shadow-xl">
                <div className="bg-amber-500 text-slate-950 font-black text-2xl px-3.5 py-1.5 rounded-xl shadow-lg">
                  ★ {(spot.audience_score || 0).toFixed(1)}
                </div>
                <div>
                  <div className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest">AUDIENCE RATING</div>
                  <div className="text-[11px] text-amber-400 font-bold">{spot.total_audience_count || 0} User Marks (0-5)</div>
                </div>
              </div>
            </div>
          </div>

          {/* Admin Breakdown */}
          <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-slate-800 text-center">
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
              <div className="text-[10px] text-slate-400 uppercase font-semibold">Admin Achar</div>
              <div className="text-lg font-black text-amber-400 mt-0.5">★ {(spot.official_achar || 0).toFixed(1)}</div>
            </div>
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
              <div className="text-[10px] text-slate-400 uppercase font-semibold">Admin Size</div>
              <div className="text-lg font-black text-amber-400 mt-0.5">★ {(spot.official_size || 0).toFixed(1)}</div>
            </div>
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
              <div className="text-[10px] text-slate-400 uppercase font-semibold">Admin Value</div>
              <div className="text-lg font-black text-amber-400 mt-0.5">★ {(spot.official_value || 0).toFixed(1)}</div>
            </div>
          </div>
        </div>

        {/* Admin Review Section */}
        <div className="mb-10 bg-slate-900/60 border border-slate-800 p-6 rounded-3xl">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-black text-white flex items-center gap-2">
              <History className="w-5 h-5 text-amber-500" />
              <span>Admin Official Review</span>
            </h2>
            <button
              onClick={() => setUpdateModalOpen(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-gradient-to-r from-amber-400 to-orange-400 hover:from-amber-300 hover:to-orange-300 text-slate-950 font-extrabold rounded-xl shadow-lg transition-all text-xs"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Log Admin Review Update
            </button>
          </div>
          <p className="text-slate-300 text-sm leading-relaxed bg-slate-950/60 p-4 rounded-2xl border border-slate-800/80">
            {spot.official_notes || 'No official admin notes added for this spot yet.'}
          </p>
        </div>

        {/* User Audience Comments & 0-5 Marks Rating Section */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-black text-white">People's Comments & Ratings</h2>
              <p className="text-xs text-slate-400 mt-0.5">Leave a comment and rate this spot from 0 to 5 marks.</p>
            </div>
            <div className="text-xs bg-amber-500/10 border border-amber-500/20 text-amber-400 px-3 py-1.5 rounded-full font-bold">
              Avg Audience Score: ★ {(spot.audience_score || 0).toFixed(1)} / 5.0
            </div>
          </div>

          {/* Add User Comment & Rating Form */}
          <UserCommentForm spotId={spot.id} onSuccess={loadSpot} />

          {/* Comments List */}
          {!spot.comments || spot.comments.length === 0 ? (
            <div className="text-center py-10 bg-slate-900/40 rounded-2xl border border-slate-800 text-slate-500 text-sm">
              No user comments yet. Be the first person to leave a comment and give marks!
            </div>
          ) : (
            <div className="space-y-3">
              {spot.comments.map((comment) => (
                <div key={comment.id} className="bg-slate-900/80 border border-slate-800 p-4 rounded-2xl flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white text-sm">{comment.user_name || 'Momo Enthusiast'}</span>
                    <div className="bg-amber-500/10 border border-amber-500/30 text-amber-400 font-extrabold text-xs px-2.5 py-1 rounded-lg">
                      ★ {comment.user_score.toFixed(1)} / 5.0 Marks
                    </div>
                  </div>
                  <p className="text-slate-300 text-xs leading-relaxed">{comment.comment_text}</p>
                  <span className="text-[10px] text-slate-500">
                    {new Date(comment.created_at).toLocaleDateString()} at {new Date(comment.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      <AddReviewUpdateModal
        spotId={spot.id}
        spotName={spot.name}
        isOpen={updateModalOpen}
        onClose={() => setUpdateModalOpen(false)}
        onSuccess={loadSpot}
      />
    </div>
  );
}

function UserCommentForm({ spotId, onSuccess }: { spotId: string; onSuccess: () => void }) {
  const [userName, setUserName] = useState('');
  const [userScore, setUserScore] = useState(4.5);
  const [commentText, setCommentText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [authRequired, setAuthRequired] = useState(false);

  useEffect(() => {
    const { getCurrentUser } = require('@/lib/api');
    const u = getCurrentUser();
    if (u) {
      setUserName(u.username);
      setAuthRequired(false);
    } else {
      setAuthRequired(true);
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    setSubmitting(true);
    const { submitComment, getCurrentUser } = await import('@/lib/api');
    const currentUser = getCurrentUser();

    if (!currentUser) {
      alert("Please sign in first to post a comment and rating marks.");
      setSubmitting(false);
      return;
    }

    const res = await submitComment({
      spot_id: spotId,
      user_name: currentUser.username || userName || 'Momo Enthusiast',
      user_score: Number(userScore),
      comment_text: commentText,
    });
    setSubmitting(false);
    if (res) {
      setCommentText('');
      setUserScore(4.5);
      onSuccess();
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-slate-900 border border-slate-800 p-5 rounded-2xl space-y-4 shadow-lg">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-white">Write a Comment & Rate (0-5 Marks)</h3>
        {authRequired && (
          <span className="text-[10px] text-amber-400 font-bold bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
            🔒 Sign In Required
          </span>
        )}
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs text-slate-400 mb-1 font-medium">Your Name</label>
          <input
            type="text"
            placeholder="e.g. Rahul Sharma"
            value={userName}
            onChange={(e) => setUserName(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
          />
        </div>

        <div>
          <label className="block text-xs text-slate-400 mb-1 font-medium">Your Rating Marks (0.0 - 5.0)</label>
          <div className="flex items-center gap-3 bg-slate-950 border border-slate-800 px-3 py-1.5 rounded-xl">
            <input
              type="range"
              min="0"
              max="5"
              step="0.5"
              value={userScore}
              onChange={(e) => setUserScore(parseFloat(e.target.value))}
              className="w-full accent-amber-500 h-2 bg-slate-800 rounded-lg cursor-pointer"
            />
            <span className="text-sm font-black text-amber-400 min-w-[3.5rem] text-right">
              ★ {userScore.toFixed(1)}
            </span>
          </div>
        </div>
      </div>

      <div>
        <label className="block text-xs text-slate-400 mb-1 font-medium">Comment</label>
        <textarea
          rows={3}
          required
          placeholder="Share your thoughts about this momo spot..."
          value={commentText}
          onChange={(e) => setCommentText(e.target.value)}
          className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-amber-500"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold rounded-xl text-xs transition-all shadow-md"
      >
        {submitting ? 'Submitting...' : 'Post Comment & Marks'}
      </button>
    </form>
  );
}
