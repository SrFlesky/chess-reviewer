/**
 * Rough "game rating" estimate from the game accuracy, calibrated against
 * Chess.com's estimated ratings (see test/fixtures/chesscomCalibration.js).
 *
 *   elo = min + (max − min) / (1 + e^(−(accuracy − center) / spread))
 *
 * Chess.com also weighs position complexity, so a single game can differ by
 * a few hundred points. Treat it as a trend, not a rating.
 * Kept behind a small strategy interface so a better model can replace it.
 */
export const accuracyEloModel = Object.freeze({
  id: 'accuracy-logistic',
  params: { min: 200, max: 3000, center: 82, spread: 15 },
  estimate({ accuracy }) {
    const { min, max, center, spread } = this.params;
    return Math.round(min + (max - min) / (1 + Math.exp(-(accuracy - center) / spread)));
  },
});

/** Confidence grows with the number of moves the player made. */
export function estimateConfidence(movesPlayed) {
  if (movesPlayed < 10) return 'low';
  if (movesPlayed < 25) return 'medium';
  return 'high';
}

/**
 * @param {{ accuracy: number | null, movesPlayed: number }} stats
 * @param {{ estimate: (s: { accuracy: number }) => number }} model
 */
export function estimateElo(stats, model = accuracyEloModel) {
  if (stats.accuracy === null || stats.movesPlayed === 0) return null;
  return { value: model.estimate({ accuracy: stats.accuracy }), confidence: estimateConfidence(stats.movesPlayed) };
}
