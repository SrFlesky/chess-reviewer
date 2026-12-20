import { buildMoveReview, buildSummary, evaluatePosition, extractPositions } from './buildReview.js';

export const ANALYSIS_DEPTHS = Object.freeze({ fast: 12, normal: 15, deep: 18 });

/**
 * Orchestrates a full game analysis: replay → engine per position → review → summary.
 * Results are streamed: `onUpdate` receives a snapshot after every position, so the
 * UI can show each move as soon as it is reviewed. The engine is injected.
 *
 * @param {{ pgn: string }} game
 * @param {{ analyze: Function, newGame?: Function }} engine
 * @param {{
 *   depth?: number,
 *   signal?: AbortSignal,
 *   onUpdate?: (snapshot: { positions: object[], moves: object[], summary: object | null, done: number, total: number }) => void,
 * }} options
 */
export async function analyzeGame(game, engine, { depth = ANALYSIS_DEPTHS.normal, onUpdate, signal } = {}) {
  const { positions, moves } = extractPositions(game.pgn);
  await engine.newGame?.();

  const evaluated = [];
  const reviews = [];
  for (const [index, position] of positions.entries()) {
    if (signal?.aborted) throw new DOMException('Analysis aborted', 'AbortError');
    const result = position.terminal ? null : await engine.analyze(position.fen, { depth });
    evaluated.push(evaluatePosition(position, result));

    if (index > 0) {
      reviews.push(buildMoveReview(moves[index - 1], evaluated[index - 1], evaluated[index], reviews.at(-1) ?? null));
    }
    const isDone = index === positions.length - 1;
    onUpdate?.({
      depth,
      positions: [...evaluated],
      moves: [...reviews],
      summary: isDone ? buildSummary(reviews) : null,
      done: index + 1,
      total: positions.length,
    });
  }

  return { depth, positions: evaluated, moves: reviews, summary: buildSummary(reviews) };
}
