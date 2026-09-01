'use me'
'use client';

import { useState } from 'react';
import { submitComment } from '@/lib/api';
import { X, MessageSquarePlus, Star } from 'lucide-react';

interface Props {
  spotId: string;
  spotName: string;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function AddCommentModal({ spotId, spotName, isOpen, onClose, onSuccess }: Props) {
  const [userName, setUserName] = useState('');
  const [userScore, setUserScore] = useState(8.0);
  const [commentText, setCommentText] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLFormElement>) => {
    if (e.key === 'Enter' && e.target instanceof HTMLInputElement) {
      e.preventDefault();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) {
      alert('Please enter a comment.');
      return;
    }

    setLoading(true);
    const res = await submitComment({
      spot_id: spotId,
      user_name: userName || 'Anonymous Momo Lover',
      user_score: Number(userScore),
      comment_text: commentText,
    });
    setLoading(false);

    if (res) {
      onSuccess();
      onClose();
    } else {
      alert('Failed to post comment rating. Please try again.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-2 rounded-full bg-slate-800"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 mb-1">
          <MessageSquarePlus className="w-5 h-5 text-amber-400" />
          <h2 className="text-xl font-bold text-white">Rate & Comment</h2>
        </div>
        <p className="text-slate-400 text-xs mb-6">Leave your 0-10 score & thoughts for <span className="text-amber-400 font-bold">{spotName}</span></p>

        <form onSubmit={handleSubmit} onKeyDown={handleKeyDown} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Your Name</label>
            <input
              type="text"
              placeholder="e.g. Suman Tamang"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500"
            />
          </div>

          {/* User 0.0 - 10.0 Rating Slider */}
          <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800">
            <div className="flex justify-between items-center mb-2">
              <label className="text-xs font-bold text-slate-200">Your Score Rating (0.0 - 10.0)</label>
              <span className="text-2xl font-black text-amber-400 bg-amber-500/10 px-3 py-1 rounded-xl border border-amber-500/20">
                {userScore.toFixed(1)}
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="10"
              step="0.1"
              value={userScore}
              onChange={(e) => setUserScore(parseFloat(e.target.value))}
              className="w-full accent-amber-500 h-2 bg-slate-800 rounded-lg cursor-pointer"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Your Comment / Review</label>
            <textarea
              rows={3}
              required
              placeholder="How was your experience? Do you agree with the official rating?"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-amber-500"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-slate-950 font-extrabold rounded-xl shadow-lg transition-all text-sm mt-4"
          >
            {loading ? 'Posting...' : 'Post Rating & Comment'}
          </button>
        </form>
      </div>
    </div>
  );
}
