'use client';

import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Navbar from '@/components/Navbar';
import AddReviewUpdateModal from '@/components/AddReviewUpdateModal';
import SpotRatings from '@/components/SpotRatings';
import { fetchSpotById } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { criticColor } from '@/lib/score';
import { MomoSpot, Review } from '@/types';
import { MapPin, ArrowLeft, RefreshCw, History } from 'lucide-react';
import Link from 'next/link';

export default function SpotDetailPage() {
  const params = useParams();
  const { user } = useAuth();
  const spotId = params.id as string;
  const [spot, setSpot] = useState<MomoSpot | null>(null);
  const [loading, setLoading] = useState(true);
  const [updateModalOpen, setUpdateModalOpen] = useState(false);

  const loadSpot = useCallback(
    () =>
      fetchSpotById(spotId).then((data) => {
        setSpot(data);
        setLoading(false);
      }),
    [spotId]
  );

  useEffect(() => {
    loadSpot();
  }, [loadSpot]);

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
                <div className={`font-black text-2xl px-3.5 py-1.5 rounded-xl shadow-lg ${criticColor(spot.official_score)}`}>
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
                  <div className="text-[11px] text-amber-400 font-bold">{spot.total_audience_count || 0} {spot.total_audience_count === 1 ? 'person' : 'people'} (0-5)</div>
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
            {user?.role === 'admin' && <button
              onClick={() => setUpdateModalOpen(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-gradient-to-r from-amber-400 to-orange-400 hover:from-amber-300 hover:to-orange-300 text-slate-950 font-extrabold rounded-xl shadow-lg transition-all text-xs"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Log a New Visit
            </button>}
          </div>
          <p className="text-slate-300 text-sm leading-relaxed bg-slate-950/60 p-4 rounded-2xl border border-slate-800/80">
            {spot.official_notes || 'No official admin notes added for this spot yet.'}
          </p>
          <ReviewHistory reviews={spot.reviews ?? []} />
        </div>

        <SpotRatings spotId={spot.id} average={spot.audience_score} onRated={loadSpot} />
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

const dayOf = (iso: string) =>
  new Date(`${iso.slice(0, 10)}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

/** Every visit of the critic, newest first. One visit alone is already shown above. */
function ReviewHistory({ reviews }: { reviews: Review[] }) {
  if (reviews.length < 2) return null;
  return (
    <div className="mt-6">
      <h3 className="text-sm font-bold text-white mb-3">All visits</h3>
      <ol className="space-y-4 border-l border-slate-800 pl-4">
        {reviews.map((r) => (
          <li key={r.id}>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400">
              <span className="text-sm font-black text-amber-400">★ {r.score.toFixed(1)}</span>
              <span>{dayOf(r.visited_on)}</span>
              {r.reason && <span>{r.reason}</span>}
              <span>
                Achar {r.achar.toFixed(1)}, size {r.size.toFixed(1)}, value {r.value.toFixed(1)}
              </span>
            </div>
            {r.notes && <p className="text-sm text-slate-300 mt-1">{r.notes}</p>}
          </li>
        ))}
      </ol>
    </div>
  );
}
