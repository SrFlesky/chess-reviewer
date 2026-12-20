import { buildMoveReviews, buildSummary, evaluatePosition, extractPositions } from './buildReview.js';

export const ANALYSIS_DEPTHS = Object.freeze({
  fast: 12,
  normal: 15,
  deep: 18,
});

/**
 * Orchestrates a full game analysis: replay → engine per position → review → summary.
 * The engine is injected (browser worker or Node child process).
 *
 * @param {{ pgn: string }} game
 * @param {{ analyze: Function, newGame?: Function }} engine
 * @param {{ depth?: number, onProgress?: (done: number, total: number) => void, signal?: AbortSignal }} options
 */
export async function analyzeGame(game, engine, { depth = ANALYSIS_DEPTHS.normal, onProgress, signal } = {}) {
  const { positions, moves } = extractPositions(game.pgn);
  await engine.newGame?.();

  const evaluated = [];
  for (const [index, position] of positions.entries()) {
    if (signal?.aborted) throw new DOMException('Analysis aborted', 'AbortError');
    const result = position.terminal ? null : await engine.analyze(position.fen, { depth });
    evaluated.push(evaluatePosition(position, result));
    onProgress?.(index + 1, positions.length);
  }

  const reviews = buildMoveReviews(evaluated, moves);
  return {
    depth,
    positions: evaluated,
    moves: reviews,
    summary: buildSummary(reviews),
  };
}
