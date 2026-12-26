'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import { createSpot, searchPlaces } from '@/lib/api';
import { Place } from '@/types';
import { MapPin, ArrowLeft, Search, Loader2 } from 'lucide-react';
import Link from 'next/link';

const LocationPicker = dynamic(() => import('@/components/LocationPicker'), { ssr: false });

export default function AddSpotPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('Kathmandu');
  const [latitude, setLatitude] = useState<number>(27.7033);
  const [longitude, setLongitude] = useState<number>(85.3122);
  const [specialty, setSpecialty] = useState('Buff Steam Momo');
  // Multi-select states
  const [selectedMomoTypes, setSelectedMomoTypes] = useState<string[]>(['Steam Momo']);
  const [selectedMeatTypes, setSelectedMeatTypes] = useState<string[]>(['Buff']);

  const momoOptions = ['Steam Momo', 'Kothey Momo', 'C-Momo', 'Jhol Momo', 'Open Momo', 'Fried Momo', 'Sadheko Momo'];
  const meatOptions = ['Buff', 'Chicken', 'Pork', 'Veg', 'Paneer', 'Mutton'];

  const toggleMomoType = (type: string) => {
    setSelectedMomoTypes(prev =>
      prev.includes(type) ? (prev.length > 1 ? prev.filter(t => t !== type) : prev) : [...prev, type]
    );
  };

  const toggleMeatType = (type: string) => {
    setSelectedMeatTypes(prev =>
      prev.includes(type) ? (prev.length > 1 ? prev.filter(t => t !== type) : prev) : [...prev, type]
    );
  };
  const [priceRange, setPriceRange] = useState('Rs. 150 - 250');

  // Rating Fields
  const [overallScore, setOverallScore] = useState<number>(4.5);
  const [acharScore, setAcharScore] = useState<number>(4.5);
  const [sizeScore, setSizeScore] = useState<number>(4.0);
  const [valueScore, setValueScore] = useState<number>(4.5);
  const [notes, setNotes] = useState('');

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState('');

  // Location search. It runs only when asked: the map service forbids searching while typing.
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Place[] | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState('');

  // Enter must not submit the half-filled form
  const handleKeyDown = (e: React.KeyboardEvent<HTMLFormElement>) => {
    if (e.key === 'Enter' && e.target instanceof HTMLInputElement) {
      e.preventDefault();
    }
  };

  const runSearch = async () => {
    if (isSearching) return;
    setIsSearching(true);
    setSearchError('');
    setSearchResults(null);
    try {
      setSearchResults(await searchPlaces(searchQuery));
    } catch (err) {
      setSearchError(err instanceof Error ? err.message : 'Place search did not work.');
    } finally {
      setIsSearching(false);
    }
  };

  const handleSelectLocation = (place: Place) => {
    setAddress(place.name);
    setLatitude(place.latitude);
    setLongitude(place.longitude);
    if (place.city) setCity(place.city);
    setSearchResults(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const spot = await createSpot({
        name,
        address,
        city,
        latitude,
        longitude,
        specialty_type: specialty,
        momo_types: selectedMomoTypes,
        meat_types: selectedMeatTypes,
        price_range: priceRange,
        description: '',
        official_score: overallScore,
        official_achar: acharScore,
        official_size: sizeScore,
        official_value: valueScore,
        official_notes: notes,
      });
      router.push(`/spots/${spot.slug}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save the spot.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans pb-16">
      <Navbar />

      <main className="max-w-2xl mx-auto px-4 py-8">
        <Link href="/" className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-amber-400 mb-6 transition-colors font-medium">
          <ArrowLeft className="w-4 h-4" /> Back to Spots
        </Link>

        <div className="bg-slate-900 border border-slate-800 p-8 rounded-3xl shadow-2xl">
          <h1 className="text-2xl font-black text-white mb-2">Review & Add Momo Spot</h1>
          <p className="text-slate-400 text-xs mb-6">Add a spot to your personal One Bite Momodex index with full ratings.</p>

          <form onSubmit={handleSubmit} onKeyDown={handleKeyDown} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Spot Name</label>
              <input
                type="text"
                required
                placeholder="e.g. Delicious C-Momo Spot"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            {/* Overall Admin Score Slider */}
            <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800">
              <div className="flex justify-between items-center mb-2">
                <label className="text-xs font-bold text-slate-200">Admin Rating Score (0.0 - 5.0)</label>
                <span className="text-2xl font-black text-amber-400 bg-amber-500/10 px-3 py-1 rounded-xl border border-amber-500/20">
                  ★ {overallScore.toFixed(1)}
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="5"
                step="0.5"
                value={overallScore}
                onChange={(e) => setOverallScore(parseFloat(e.target.value))}
                className="w-full accent-amber-500 h-2 bg-slate-800 rounded-lg cursor-pointer"
              />
            </div>

            {/* Sub-ratings */}
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-slate-400 mb-1">Achar Score (1-5)</label>
                <input
                  type="number"
                  min="1"
                  max="5"
                  step="0.5"
                  value={acharScore}
                  onChange={(e) => setAcharScore(parseFloat(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-amber-400 font-bold"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-slate-400 mb-1">Size & Filling (1-5)</label>
                <input
                  type="number"
                  min="1"
                  max="5"
                  step="0.5"
                  value={sizeScore}
                  onChange={(e) => setSizeScore(parseFloat(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-amber-400 font-bold"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-slate-400 mb-1">Value (1-5)</label>
                <input
                  type="number"
                  min="1"
                  max="5"
                  step="0.5"
                  value={valueScore}
                  onChange={(e) => setValueScore(parseFloat(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-amber-400 font-bold"
                />
              </div>
            </div>

            {/* Location */}
            <div className="space-y-3">
              <div>
                <label htmlFor="place-search" className="block text-xs font-semibold text-slate-300 mb-1">Find the place</label>
                <div className="flex gap-2">
                  <input
                    id="place-search"
                    type="text"
                    placeholder="e.g. Jhamsikhel, Lalitpur"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && void runSearch()}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                  />
                  <button
                    type="button"
                    onClick={runSearch}
                    disabled={isSearching || searchQuery.trim().length < 3}
                    className="shrink-0 flex items-center gap-1.5 bg-slate-900 border border-slate-800 hover:border-amber-500/50 text-white text-xs font-bold px-4 rounded-xl transition-all disabled:opacity-50"
                  >
                    {isSearching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4 text-amber-400" />}
                    Search
                  </button>
                </div>
                {searchError && <p role="alert" className="text-sm text-red-400 mt-2">{searchError}</p>}
                {searchResults?.length === 0 && (
                  <p className="text-sm text-slate-400 mt-2">Nothing found. Place the pin on the map and type the address yourself.</p>
                )}
                {searchResults && searchResults.length > 0 && (
                  <div className="mt-2 border border-slate-800 rounded-xl overflow-hidden divide-y divide-slate-800">
                    {searchResults.map((place) => (
                      <button
                        key={`${place.latitude},${place.longitude},${place.name}`}
                        type="button"
                        onClick={() => handleSelectLocation(place)}
                        className="w-full text-left p-3 bg-slate-950 hover:bg-slate-800/80 transition-colors flex items-start gap-2.5 text-xs text-white"
                      >
                        <MapPin className="w-4 h-4 text-amber-500 shrink-0" />
                        <span className="line-clamp-2">{place.name}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <LocationPicker
                  latitude={latitude}
                  longitude={longitude}
                  onMove={(lat, lng) => {
                    setLatitude(lat);
                    setLongitude(lng);
                  }}
                />
                <p className="text-xs text-slate-400 mt-1">Drag the pin, or tap the map, to mark the exact door.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label htmlFor="address" className="block text-xs font-semibold text-slate-300 mb-1">Address</label>
                  <input id="address" type="text" required value={address} onChange={(e) => setAddress(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-500" />
                </div>
                <div>
                  <label htmlFor="city" className="block text-xs font-semibold text-slate-300 mb-1">City</label>
                  <input id="city" type="text" required value={city} onChange={(e) => setCity(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-500" />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Specialty Description</label>
              <input
                type="text"
                placeholder="e.g. Signature Buff Jhol & Spicy C-Momo"
                value={specialty}
                onChange={(e) => setSpecialty(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            {/* Multi-Select Momo Types */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Momo Types Available <span className="text-[10px] text-amber-400 font-normal">(Select multiple)</span>
              </label>
              <div className="flex flex-wrap gap-2">
                {momoOptions.map((type) => {
                  const isSelected = selectedMomoTypes.includes(type);
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() => toggleMomoType(type)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${
                        isSelected
                          ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-md'
                          : 'bg-slate-950 text-slate-400 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      {isSelected ? '✓ ' : '+ '}{type}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Multi-Select Meat / Filling */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Meat / Fillings Available <span className="text-[10px] text-amber-400 font-normal">(Select multiple)</span>
              </label>
              <div className="flex flex-wrap gap-2">
                {meatOptions.map((meat) => {
                  const isSelected = selectedMeatTypes.includes(meat);
                  return (
                    <button
                      key={meat}
                      type="button"
                      onClick={() => toggleMeatType(meat)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${
                        isSelected
                          ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-md'
                          : 'bg-slate-950 text-slate-400 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      {isSelected ? '✓ ' : '+ '}{meat}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Price Range</label>
              <input
                type="text"
                placeholder="e.g. Rs. 140 - 240"
                value={priceRange}
                onChange={(e) => setPriceRange(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Review Notes & Verdict</label>
              <textarea
                rows={3}
                placeholder="How was the skin thickness,achar spiciness, juice content?"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            {error && <p role="alert" className="text-sm text-red-400">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-slate-950 font-extrabold rounded-xl shadow-lg transition-all text-sm mt-4"
            >
              {loading ? 'Saving Spot...' : 'Publish One Bite Momo Spot'}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
