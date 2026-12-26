'use client';

import { useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';
import MomoSpotCard from '@/components/MomoSpotCard';
import { fetchSpots } from '@/lib/api';
import { MomoSpot } from '@/types';
import { UtensilsCrossed, Search } from 'lucide-react';

export default function SpotsDirectoryPage() {
  const [spots, setSpots] = useState<MomoSpot[]>([]);
  const [search, setSearch] = useState('');
  const [cityFilter, setCityFilter] = useState('');
  const [specialtyFilter, setSpecialtyFilter] = useState('');
  const [sortFilter, setSortFilter] = useState('rating_desc');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      const data = await fetchSpots({
        search,
        city: cityFilter,
        specialty: specialtyFilter,
        sort: sortFilter,
      });
      setSpots(data);
      setLoading(false);
    }
    loadData();
  }, [search, cityFilter, specialtyFilter, sortFilter]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans pb-16">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-black text-white flex items-center gap-2">
              <UtensilsCrossed className="w-7 h-7 text-amber-500" />
              <span>Momo Spots Directory</span>
            </h1>
            <p className="text-xs text-slate-400 mt-1">Browse all reviewed momo spots across Nepal.</p>
          </div>

          <span className="bg-amber-500/10 border border-amber-500/20 text-amber-400 font-extrabold text-xs px-3.5 py-1.5 rounded-full">
            {spots.length} Spots Logged
          </span>
        </div>

        {/* Filter Controls */}
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl mb-8 flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-500" />
            <input
              type="text"
              placeholder="Search by spot name or location..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <select
              value={cityFilter}
              onChange={(e) => setCityFilter(e.target.value)}
              className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-300 focus:outline-none focus:border-amber-500"
            >
              <option value="">All Cities</option>
              <option value="Kathmandu">Kathmandu</option>
              <option value="Lalitpur">Lalitpur</option>
              <option value="Bhaktapur">Bhaktapur</option>
              <option value="Pokhara">Pokhara</option>
            </select>

            <select
              value={specialtyFilter}
              onChange={(e) => setSpecialtyFilter(e.target.value)}
              className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-300 focus:outline-none focus:border-amber-500"
            >
              <option value="">All Specialties</option>
              <option value="Buff">Buff</option>
              <option value="Chicken">Chicken</option>
              <option value="Kothey">Kothey</option>
              <option value="C-Momo">C-Momo</option>
              <option value="Jhol">Jhol Momo</option>
              <option value="Open">Open Momo</option>
            </select>

            <select
              value={sortFilter}
              onChange={(e) => setSortFilter(e.target.value)}
              className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-amber-400 font-semibold focus:outline-none focus:border-amber-500"
            >
              <option value="rating_desc">Highest Rated</option>
              <option value="audience_desc">Audience Favorites</option>
              <option value="newest">Newest First</option>
            </select>
          </div>
        </div>

        {/* Spot Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-80 bg-slate-900/50 animate-pulse rounded-2xl" />
            ))}
          </div>
        ) : spots.length === 0 ? (
          <div className="text-center py-16 bg-slate-900/50 rounded-2xl border border-slate-800 text-slate-400 text-sm">
            {sortFilter === 'audience_desc' && !search
              ? 'No spot here has ratings from 3 people yet. Search by name to find the others.'
              : 'No momo spots found matching your search criteria.'}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {spots.map((spot) => (
              <MomoSpotCard key={spot.id} spot={spot} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
