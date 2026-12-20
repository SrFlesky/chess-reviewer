/**
 * Accuracy models.
 *
 * Per move (shown on each move): Lichess' published curve
 *   moveAccuracy = 103.1668 · e^(−0.04354 · winLoss) − 3.1669, clamped to [0, 100]
 *
 * Per game (summary): calibrated against Chess.com "Game Review" (CAPS2) results.
 * Chess.com's formula is not public; the best simple fit we found is a
 * log-logistic curve on the AVERAGE win% lost per move:
 *   gameAccuracy = 100 / (1 + (avgWinLoss / scale)^shape)
 * Calibration data lives in test/fixtures/chesscomCalibration.js.
 */
export const GAME_ACCURACY_MODEL = Object.freeze({ scale: 5.9, shape: 1.5 });

export function moveAccuracy(winLoss) {
  const raw = 103.1668 * Math.exp(-0.04354 * Math.max(0, winLoss)) - 3.1669;
  return Math.max(0, Math.min(100, raw));
}

export function averageWinLoss(winLosses) {
  if (winLosses.length === 0) return null;
  return winLosses.reduce((sum, loss) => sum + Math.max(0, loss), 0) / winLosses.length;
}

/** @param {number[]} winLosses win% lost on each of the player's moves */
export function gameAccuracy(winLosses, model = GAME_ACCURACY_MODEL) {
  const average = averageWinLoss(winLosses);
  if (average === null) return null;
  return 100 / (1 + (average / model.scale) ** model.shape);
}

/** Average centipawn loss, capping each move so one mate blunder doesn't dominate. */
export function averageCentipawnLoss(cpLosses, capPerMove = 1000) {
  if (cpLosses.length === 0) return null;
  return cpLosses.reduce((sum, loss) => sum + Math.min(capPerMove, Math.max(0, loss)), 0) / cpLosses.length;
}
