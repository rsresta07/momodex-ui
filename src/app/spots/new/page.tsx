'use me'
'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import { createSpot } from '@/lib/api';
import { MapPin, ArrowLeft, Search, Loader2 } from 'lucide-react';
import Link from 'next/link';

interface PlaceSearchResult {
  place_id: number;
  display_name: string;
  lat: string;
  lon: string;
  address?: {
    city?: string;
    town?: string;
    village?: string;
  };
}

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
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');

  // Rating Fields
  const [overallScore, setOverallScore] = useState<number>(4.5);
  const [acharScore, setAcharScore] = useState<number>(4.5);
  const [sizeScore, setSizeScore] = useState<number>(4.0);
  const [valueScore, setValueScore] = useState<number>(4.5);
  const [notes, setNotes] = useState('');

  const [loading, setLoading] = useState(false);

  // Location Search State
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<PlaceSearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Prevent Enter key from submitting form
  const handleKeyDown = (e: React.KeyboardEvent<HTMLFormElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
    }
  };

  useEffect(() => {
    if (!searchQuery || searchQuery.trim().length < 3) {
      setSearchResults([]);
      setShowDropdown(false);
      return;
    }

    const timer = setTimeout(async () => {
      setIsSearching(true);
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
            searchQuery + ', Nepal'
          )}&addressdetails=1&limit=5`
        );
        if (res.ok) {
          const data = await res.json();
          setSearchResults(data);
          setShowDropdown(true);
        }
      } catch (err) {
        console.error('Location search error:', err);
      } finally {
        setIsSearching(false);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelectLocation = (place: PlaceSearchResult) => {
    setAddress(place.display_name);
    setLatitude(parseFloat(place.lat));
    setLongitude(parseFloat(place.lon));

    // Extract city directly from OpenStreetMap address details
    const detectedCity =
      place.address?.city ||
      place.address?.town ||
      place.address?.village ||
      place.display_name.split(',')[1]?.trim() ||
      'Kathmandu';
    setCity(detectedCity);

    setShowDropdown(false);
    setSearchQuery(place.display_name);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const newSpot = await createSpot({
      name,
      address,
      city,
      latitude: Number(latitude),
      longitude: Number(longitude),
      specialty_type: specialty,
      momo_type: selectedMomoTypes.join(', '),
      meat_type: selectedMeatTypes.join(', '),
      price_range: priceRange,
      description,
      image_url: imageUrl,
      official_score: Number(overallScore),
      official_achar: Number(acharScore),
      official_size: Number(sizeScore),
      official_value: Number(valueScore),
      official_notes: notes,
    });
    setLoading(false);

    if (newSpot) {
      router.push(`/spots/${newSpot.id}`);
    } else {
      alert('Failed to add momo spot.');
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

            {/* Location Search */}
            <div className="relative" ref={dropdownRef}>
              <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center justify-between">
                <span>Address / Location Search</span>
                <span className="text-[10px] text-amber-400 font-normal">OpenStreetMap API</span>
              </label>
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-500" />
                <input
                  type="text"
                  placeholder="Search location (e.g. Jhamsikhel, Lalitpur or New Road, Kathmandu)..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setAddress(e.target.value);
                  }}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-10 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                />
                {isSearching && (
                  <Loader2 className="w-4 h-4 absolute right-3.5 top-3.5 text-amber-400 animate-spin" />
                )}
              </div>

              {showDropdown && searchResults.length > 0 && (
                <div className="absolute z-50 left-0 right-0 mt-1.5 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl max-h-60 overflow-y-auto divide-y divide-slate-800">
                  {searchResults.map((place) => (
                    <button
                      key={place.place_id}
                      type="button"
                      onClick={() => handleSelectLocation(place)}
                      className="w-full text-left p-3 hover:bg-slate-800/80 transition-colors flex items-start gap-2.5"
                    >
                      <MapPin className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                      <div>
                        <div className="text-xs font-semibold text-white line-clamp-1">{place.display_name}</div>
                        <div className="text-[10px] text-slate-400">Lat: {parseFloat(place.lat).toFixed(4)}, Lon: {parseFloat(place.lon).toFixed(4)}</div>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {/* Auto-detected City Display */}
              {city && (
                <div className="flex items-center gap-2 mt-2 text-xs text-slate-400">
                  <span>Detected City / Area:</span>
                  <span className="bg-amber-500/10 text-amber-400 font-bold px-2.5 py-0.5 rounded-full border border-amber-500/20">
                    📍 {city}
                  </span>
                </div>
              )}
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
