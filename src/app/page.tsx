'use me'
'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import Navbar from '@/components/Navbar';
import MomoSpotCard from '@/components/MomoSpotCard';
import { fetchSpots, fetchLeaderboard } from '@/lib/api';
import { MomoSpot } from '@/types';
import { Flame, MapPin, Search, Sparkles, Filter } from 'lucide-react';

const MomoMap = dynamic(() => import('@/components/MomoMap'), { ssr: false });

export default function Home() {
  const [spots, setSpots] = useState<MomoSpot[]>([]);
  const [leaderboard, setLeaderboard] = useState<MomoSpot[]>([]);
  const [search, setSearch] = useState('');
  const [cityFilter, setCityFilter] = useState('');
  const [specialtyFilter, setSpecialtyFilter] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      const [allSpots, topSpots] = await Promise.all([
        fetchSpots({ search, city: cityFilter, specialty: specialtyFilter }),
        fetchLeaderboard(),
      ]);
      setSpots(allSpots);
      setLeaderboard(topSpots);
      setLoading(false);
    }
    loadData();
  }, [search, cityFilter, specialtyFilter]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-16 px-4 sm:px-6 lg:px-8 border-b border-slate-900 bg-radial from-slate-900 via-slate-950 to-slate-950">
        <div className="max-w-5xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-bold mb-6 animate-pulse">
            <Sparkles className="w-4 h-4" />
            <span>Nepal's Premier Momo Rating Platform</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-black text-white tracking-tight leading-tight">
            One Bite Momo Ratings for <span className="bg-gradient-to-r from-amber-400 via-orange-400 to-red-500 bg-clip-text text-transparent">Nepal</span>
          </h1>

          <p className="mt-4 text-slate-400 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
            Everybody knows the rules! Discover, rate, and map every legendary Steam, Kothey, C-Momo, and Jhol momo spot across Kathmandu, Lalitpur, and Pokhara.
          </p>

          {/* Search & Filters Bar */}
          <div className="mt-8 max-w-3xl mx-auto bg-slate-900/90 border border-slate-800 p-3 rounded-2xl shadow-2xl flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-500" />
              <input
                type="text"
                placeholder="Search Momo spots (e.g., Dharahara, Narayan Daiko)..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="flex gap-2">
              <select
                value={cityFilter}
                onChange={(e) => setCityFilter(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-300 focus:outline-none focus:border-amber-500"
              >
                <option value="">All Cities</option>
                <option value="Kathmandu">Kathmandu</option>
                <option value="Lalitpur">Lalitpur</option>
                <option value="Bhaktapur">Bhaktapur</option>
              </select>

              <select
                value={specialtyFilter}
                onChange={(e) => setSpecialtyFilter(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-300 focus:outline-none focus:border-amber-500"
              >
                <option value="">All Types</option>
                <option value="Buff">Buff</option>
                <option value="Chicken">Chicken</option>
                <option value="Kothey">Kothey</option>
                <option value="C-Momo">C-Momo</option>
                <option value="Jhol">Jhol Momo</option>
                <option value="Open">Open Momo</option>
              </select>
            </div>
          </div>
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
        {/* OpenStreetMap Interactive Section */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-black text-white flex items-center gap-2">
                <MapPin className="w-6 h-6 text-amber-500" />
                <span>Interactive Momo Map (OpenStreetMap)</span>
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Explore momo locations across Nepal with real-time location pins.
              </p>
            </div>
          </div>

          <div className="h-[450px]">
            <MomoMap spots={spots} />
          </div>
        </section>

        {/* Leaderboard Section */}
        <section>
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-black text-white flex items-center gap-2">
                <Flame className="w-6 h-6 text-orange-500 fill-orange-500" />
                <span>Top Rated Momo Spots</span>
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Highest rated by community One Bite reviews.
              </p>
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-80 bg-slate-900/50 animate-pulse rounded-2xl" />
              ))}
            </div>
          ) : leaderboard.length === 0 ? (
            <div className="text-center py-12 text-slate-500 text-sm">No momo spots found.</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {leaderboard.slice(0, 3).map((spot, idx) => (
                <MomoSpotCard key={spot.id} spot={spot} rank={idx + 1} />
              ))}
            </div>
          )}
        </section>

        {/* Full Directory Section */}
        <section>
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-black text-white">All Momo Spots ({spots.length})</h2>
              <p className="text-xs text-slate-400 mt-1">Browse all registered spots in Nepal.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {spots.map((spot) => (
              <MomoSpotCard key={spot.id} spot={spot} />
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-900 bg-slate-950 py-8 text-center text-xs text-slate-500">
        <p>Momodex &copy; 2026 — Built with Golang API & Next.js for Nepal Momo Lovers 🥟</p>
      </footer>
    </div>
  );
}
