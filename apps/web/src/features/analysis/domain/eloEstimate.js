/**
 * Rough "performance Elo" from average centipawn loss (ACPL).
 * Exponential fit to commonly cited ACPL ↔ rating anchors
 * (≈70 → 1200, ≈45 → 1600, ≈30 → 2000, ≈18 → 2500).
 * It is an ESTIMATE from one game: treat it as a trend, not a rating.
 *
 * Kept behind a small strategy interface so a better model can replace it.
 */
const MIN_ELO = 400;
const MAX_ELO = 2900;

export const acplEloModel = {
  id: 'acpl-exponential',
  estimate: ({ acpl }) => Math.round(Math.max(MIN_ELO, Math.min(MAX_ELO, 3000 * Math.exp(-0.012 * acpl)))),
};

/** Confidence grows with the number of non-trivial moves the player made. */
export function estimateConfidence(movesPlayed) {
  if (movesPlayed < 10) return 'low';
  if (movesPlayed < 25) return 'medium';
  return 'high';
}

/**
 * @param {{ acpl: number | null, movesPlayed: number }} stats
 * @param {{ estimate: (s: { acpl: number }) => number }} model
 */
export function estimateElo(stats, model = acplEloModel) {
  if (stats.acpl === null || stats.movesPlayed === 0) return null;
  return {
    value: model.estimate({ acpl: stats.acpl }),
    confidence: estimateConfidence(stats.movesPlayed),
  };
}
