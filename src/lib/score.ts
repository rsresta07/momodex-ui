/** Badge color of a critic score. The audience score is always amber. */
export function criticColor(score: number): string {
  if (score >= 4.5) return 'bg-emerald-500 text-white shadow-emerald-500/20';
  if (score >= 4.0) return 'bg-amber-500 text-white shadow-amber-500/20';
  if (score >= 3.0) return 'bg-orange-500 text-white shadow-orange-500/20';
  return 'bg-slate-700 text-white';
}
