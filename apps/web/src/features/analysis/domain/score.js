/**
 * Evaluation helpers. Internally every score is stored from WHITE's point of view:
 *   { cp: number | null, mate: number | null }
 * mate > 0 → white mates in N, mate < 0 → black mates in N.
 */

export const MATE_CP = 10_000;

/** Convert an engine score (side-to-move perspective) to white's perspective. */
export function toWhitePerspective(score, sideToMove) {
  if (sideToMove === 'w') return { ...score };
  return {
    cp: score.cp === null ? null : -score.cp,
    mate: score.mate === null ? null : -score.mate,
  };
}

/** Collapse a score into centipawns (mate → ±10000 minus distance) for math. */
export function scoreToCp(score) {
  if (score.mate !== null && score.mate !== undefined) {
    if (score.mate === 0) return 0;
    const sign = Math.sign(score.mate);
    return sign * (MATE_CP - Math.abs(score.mate) * 10);
  }
  return score.cp ?? 0;
}

/**
 * Win probability for white (0-100) from centipawns.
 * Same logistic curve Lichess uses for accuracy computation.
 */
export function cpToWinPercent(cp) {
  const clamped = Math.max(-1000, Math.min(1000, cp));
  return 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * clamped)) - 1);
}

export function scoreToWinPercent(score) {
  if (score.mate !== null && score.mate !== undefined && score.mate !== 0) return score.mate > 0 ? 100 : 0;
  return cpToWinPercent(scoreToCp(score));
}

/** Flip a white-perspective value for the given mover. */
export const forColor = (whiteValue, color, center = 0) => (color === 'w' ? whiteValue : 2 * center - whiteValue);

/** "+0.46", "-1.20", "M3", "-M2", "1-0" style label from white's perspective. */
export function formatScore(score) {
  if (score.mate !== null && score.mate !== undefined) {
    if (score.mate === 0) return '#';
    return `${score.mate > 0 ? '' : '-'}M${Math.abs(score.mate)}`;
  }
  const pawns = (score.cp ?? 0) / 100;
  return `${pawns > 0 ? '+' : ''}${pawns.toFixed(2)}`;
}
