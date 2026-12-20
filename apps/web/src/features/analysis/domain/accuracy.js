/**
 * Accuracy model (same curve Lichess publishes):
 *   moveAccuracy = 103.1668 * e^(-0.04354 * winLoss) - 3.1669, clamped to [0, 100]
 * Game accuracy blends arithmetic and harmonic means so a few blunders weigh more
 * than many easy moves.
 */
export function moveAccuracy(winLoss) {
  const raw = 103.1668 * Math.exp(-0.04354 * Math.max(0, winLoss)) - 3.1669;
  return Math.max(0, Math.min(100, raw));
}

export function gameAccuracy(moveAccuracies) {
  if (moveAccuracies.length === 0) return null;
  const arithmetic = moveAccuracies.reduce((sum, a) => sum + a, 0) / moveAccuracies.length;
  const harmonic = moveAccuracies.length / moveAccuracies.reduce((sum, a) => sum + 1 / Math.max(a, 1), 0);
  return (arithmetic + harmonic) / 2;
}

/** Average centipawn loss, capping each move so one mate blunder doesn't dominate. */
export function averageCentipawnLoss(cpLosses, capPerMove = 1000) {
  if (cpLosses.length === 0) return null;
  return cpLosses.reduce((sum, loss) => sum + Math.min(capPerMove, Math.max(0, loss)), 0) / cpLosses.length;
}
