'use client';

import { useState } from 'react';
import { X, RefreshCw } from 'lucide-react';
import { addReview } from '@/lib/api';

interface Props {
  spotId: string;
  spotName: string;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function AddReviewUpdateModal({ spotId, spotName, isOpen, onClose, onSuccess }: Props) {
  const [overallScore, setOverallScore] = useState(4.5);
  const [acharScore, setAcharScore] = useState(4.5);
  const [sizeScore, setSizeScore] = useState(4.0);
  const [valueScore, setValueScore] = useState(4.5);
  const [notes, setNotes] = useState('');
  const [visitReason, setVisitReason] = useState('Re-visit (Taste Update)');
  const [visitedOn, setVisitedOn] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  // Prevent Enter key from submitting form
  const handleKeyDown = (e: React.KeyboardEvent<HTMLFormElement>) => {
    if (e.key === 'Enter' && e.target instanceof HTMLInputElement) {
      e.preventDefault();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await addReview(spotId, {
        score: overallScore,
        achar: acharScore,
        size: sizeScore,
        value: valueScore,
        notes,
        reason: visitReason,
        visited_on: visitedOn,
      });
      setNotes('');
      onSuccess();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save the review.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          aria-label="Close"
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-2 rounded-full bg-slate-800"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 mb-1">
          <RefreshCw className="w-5 h-5 text-amber-400" />
          <h2 className="text-xl font-bold text-white">Log a New Visit</h2>
        </div>
        <p className="text-slate-400 text-xs mb-6">The newest visit sets the critic score of <span className="text-amber-400 font-bold">{spotName}</span></p>

        <form onSubmit={handleSubmit} onKeyDown={handleKeyDown} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Reason for Update</label>
            <select
              value={visitReason}
              onChange={(e) => setVisitReason(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-amber-400 font-bold focus:outline-none focus:border-amber-500"
            >
              <option value="Re-visit (Taste Update)">Re-visit (Taste Update)</option>
              <option value="Chef / Cook Changed">Chef / Cook Changed</option>
              <option value="Achar Recipe Changed">Achar Recipe Changed</option>
              <option value="Quality Dropped">Quality Dropped</option>
              <option value="Quality Improved">Quality Improved</option>
            </select>
          </div>

          {/* New Admin Overall Score Slider */}
          <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800">
            <div className="flex justify-between items-center mb-2">
              <label className="text-xs font-bold text-slate-200">New Admin Rating (0.0 - 5.0)</label>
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

          {/* Sub Attributes */}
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

          <div>
            <label htmlFor="visited-on" className="block text-xs font-semibold text-slate-300 mb-1">Day of the visit (empty means today)</label>
            <input
              id="visited-on"
              type="date"
              value={visitedOn}
              onChange={(e) => setVisitedOn(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white [color-scheme:dark] focus:outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Update Notes (What changed?)</label>
            <textarea
              rows={3}
              placeholder="e.g. Returned after 3 months. The new chef added Szechuan pepper to achar, much better!"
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
            {loading ? 'Logging Update...' : 'Publish Score Update'}
          </button>
        </form>
      </div>
    </div>
  );
}
