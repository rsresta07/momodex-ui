import Link from 'next/link';
import { MomoSpot } from '@/types';
import { MapPin, Flame, Utensils, History } from 'lucide-react';

interface Props {
  spot: MomoSpot;
  rank?: number;
}

export default function MomoSpotCard({ spot, rank }: Props) {
  const score = spot.official_score || 0.0;

  const getScoreColor = (s: number) => {
    if (s >= 4.5) return 'bg-emerald-500 text-white shadow-emerald-500/20';
    if (s >= 4.0) return 'bg-amber-500 text-white shadow-amber-500/20';
    if (s >= 3.0) return 'bg-orange-500 text-white shadow-orange-500/20';
    return 'bg-slate-700 text-white';
  };

  return (
    <div className="group relative bg-slate-900/80 backdrop-blur-xl border border-slate-800 rounded-2xl overflow-hidden hover:border-amber-500/50 transition-all duration-300 hover:shadow-xl hover:shadow-amber-500/10 flex flex-col justify-between">
      {rank && (
        <div className="absolute top-3 left-3 z-10 bg-slate-950/90 text-amber-400 font-extrabold px-3 py-1 rounded-full text-xs border border-amber-500/30 flex items-center gap-1 shadow-lg">
          <Flame className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
          #{rank} Ranked
        </div>
      )}

      <div>
        {/* Spot Card Header & Score */}
        <div className="p-5">
          <div className="flex items-start justify-between gap-3 mb-2">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-400 mb-1">
                <Utensils className="w-3.5 h-3.5" />
                <span>{spot.specialty_type || 'Momo Specialty'}</span>
              </div>
              <h3 className="text-xl font-bold text-white group-hover:text-amber-400 transition-colors line-clamp-1">
                {spot.name}
              </h3>
            </div>

            {/* Critic Score Badge (0-5) */}
            <div className="flex flex-col items-end shrink-0">
              <div className={`px-3 py-1 rounded-xl font-black text-lg shadow-lg border border-white/10 ${getScoreColor(score)}`}>
                ★ {score.toFixed(1)}
              </div>
              <span className="text-[9px] text-slate-400 font-bold tracking-wider uppercase mt-0.5">CRITIC (0-5)</span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 text-slate-400 text-xs mt-1.5">
            <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            <span className="truncate">{spot.address}, {spot.city}</span>
          </div>

          <p className="text-slate-400 text-xs mt-3 line-clamp-2 leading-relaxed">
            {spot.description || 'Reviewed for the official Momodex One Bite collection.'}
          </p>

          {/* Sub-ratings grid */}
          <div className="grid grid-cols-2 gap-2 mt-4 pt-3 border-t border-slate-800/80 text-center">
            <div className="bg-slate-950/50 p-2 rounded-lg border border-slate-800/50">
              <span className="text-[10px] text-amber-400 block uppercase font-bold">Admin Critic</span>
              <span className="text-xs font-black text-white">★ {(spot.official_score || 0).toFixed(1)} / 5</span>
            </div>
            <div className="bg-slate-950/50 p-2 rounded-lg border border-slate-800/50">
              <span className="text-[10px] text-slate-400 block uppercase font-bold">Audience Rating</span>
              <span className="text-xs font-black text-amber-400">★ {(spot.audience_score || 0).toFixed(1)} / 5</span>
            </div>
          </div>
        </div>
      </div>

      <div className="px-5 pb-5 pt-2 flex items-center justify-between">
        <span className="text-xs font-semibold text-slate-400 bg-slate-800/60 px-2.5 py-1 rounded-md">
          {spot.price_range || 'Rs. 150 - 250'}
        </span>
        <Link
          href={`/spots/${spot.id}`}
          className="text-xs font-bold text-slate-950 bg-gradient-to-r from-amber-400 to-orange-400 hover:from-amber-300 hover:to-orange-300 px-4 py-2 rounded-xl transition-all shadow-md shadow-amber-500/20"
        >
          Review History →
        </Link>
      </div>
    </div>
  );
}
