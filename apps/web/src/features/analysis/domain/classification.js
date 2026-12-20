/**
 * Move classification, in the spirit of Chess.com's "Game Review".
 * Thresholds are expressed in win-percentage points lost by the mover and
 * live in one object so they can be tuned without touching the logic.
 */

export const Classification = Object.freeze({
  BRILLIANT: 'brilliant',
  GREAT: 'great',
  BEST: 'best',
  EXCELLENT: 'excellent',
  GOOD: 'good',
  INACCURACY: 'inaccuracy',
  MISTAKE: 'mistake',
  MISS: 'miss',
  BLUNDER: 'blunder',
});

/** Display order (summary table, legends). */
export const CLASSIFICATION_ORDER = [
  Classification.BRILLIANT,
  Classification.GREAT,
  Classification.BEST,
  Classification.EXCELLENT,
  Classification.GOOD,
  Classification.INACCURACY,
  Classification.MISTAKE,
  Classification.MISS,
  Classification.BLUNDER,
];

export const THRESHOLDS = Object.freeze({
  best: 1, // ≤ 1 point lost → as good as the engine's choice
  excellent: 2,
  good: 5,
  inaccuracy: 10,
  mistake: 20,
  /** "Great": the best move was the only one; 2nd best loses at least this much. */
  onlyMoveGap: 15,
  /** No "great" when the position was already clearly winning. */
  greatMaxWinBefore: 90,
  /** "Brilliant" sacrifices must keep at least this win% for the mover. */
  brilliantMinWinAfter: 50,
  /** ...and are not awarded when the game was already completely won. */
  brilliantMaxWinBefore: 95,
  /** "Miss" requires the mover to still be OK afterwards (otherwise it's a mistake/blunder). */
  missMinWinAfter: 40,
});

/** Classifications that hand the opponent an opportunity to punish. */
const OPPORTUNITY_GIVING = new Set([Classification.MISTAKE, Classification.BLUNDER, Classification.MISS]);

/**
 * @param {{
 *   winLoss: number,            // mover's win% lost by the move (≥ 0)
 *   winBefore: number,          // mover's win% before the move (best play)
 *   winAfter: number,           // mover's win% after the move
 *   isBestMove: boolean,        // played move equals engine's top choice
 *   secondBestGap: number|null, // win% gap between engine's 1st and 2nd line (mover's view)
 *   isSacrifice: boolean,
 *   previousOpponentClassification: string|null,
 * }} ctx
 * @returns {string}
 */
export function classifyMove(ctx) {
  const t = THRESHOLDS;
  const loss = Math.max(0, ctx.winLoss);
  const isTopMove = ctx.isBestMove || loss <= t.best;

  if (isTopMove) {
    if (
      ctx.isSacrifice &&
      loss <= t.excellent &&
      ctx.winAfter >= t.brilliantMinWinAfter &&
      ctx.winBefore <= t.brilliantMaxWinBefore
    ) {
      return Classification.BRILLIANT;
    }
    if (
      ctx.isBestMove &&
      ctx.secondBestGap !== null &&
      ctx.secondBestGap >= t.onlyMoveGap &&
      ctx.winAfter > 20 &&
      ctx.winBefore <= t.greatMaxWinBefore
    ) {
      return Classification.GREAT;
    }
    return Classification.BEST;
  }

  if (loss <= t.excellent) return Classification.EXCELLENT;
  if (loss <= t.good) return Classification.GOOD;

  const opponentGaveChance = OPPORTUNITY_GIVING.has(ctx.previousOpponentClassification);
  if (opponentGaveChance && loss > t.good && ctx.winAfter >= t.missMinWinAfter) return Classification.MISS;

  if (loss <= t.inaccuracy) return Classification.INACCURACY;
  if (loss <= t.mistake) return Classification.MISTAKE;
  return Classification.BLUNDER;
}
