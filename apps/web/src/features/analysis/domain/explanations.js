import { Classification } from './classification.js';
import { PIECE_VALUES } from './material.js';
import { formatScore } from './score.js';

/**
 * Template-based explanations. Each item is `{ key, params }` and is translated
 * in the UI (i18n keys under "explain.*"). Params ending with a `{ tKey }`
 * object are translated too (e.g. piece names).
 *
 * New rule? Add a function to RULES: (ctx) => item | null.
 */

const pieceParam = (pieceLetter) => ({ tKey: `pieces.${pieceLetter}` });
const moverMate = (score, color) => {
  if (score.mate === null || score.mate === undefined) return null;
  return color === 'w' ? score.mate : -score.mate;
};

const NEGATIVE = new Set([
  Classification.INACCURACY,
  Classification.MISTAKE,
  Classification.MISS,
  Classification.BLUNDER,
]);

const RULES = [
  (ctx) => (ctx.move.givesCheckmate ? { key: 'explain.checkmate', params: {} } : null),

  (ctx) =>
    ctx.move.classification === Classification.BRILLIANT
      ? {
          key: 'explain.sacrifice',
          params: { piece: pieceParam(ctx.move.piece) },
        }
      : null,

  (ctx) => (ctx.move.classification === Classification.GREAT ? { key: 'explain.onlyMove', params: {} } : null),

  (ctx) => {
    if (ctx.move.isBest) return null;
    const before = moverMate(ctx.move.scoreBefore, ctx.move.color);
    const after = moverMate(ctx.move.scoreAfter, ctx.move.color);
    if (before !== null && before > 0 && !(after !== null && after > 0) && ctx.move.bestMove) {
      return {
        key: 'explain.missedMate',
        params: { n: before, best: ctx.move.bestMove.san },
      };
    }
    return null;
  },

  (ctx) => {
    if (!NEGATIVE.has(ctx.move.classification)) return null;
    const after = moverMate(ctx.move.scoreAfter, ctx.move.color);
    const before = moverMate(ctx.move.scoreBefore, ctx.move.color);
    if (after !== null && after < 0 && !(before !== null && before < 0)) {
      return { key: 'explain.allowsMate', params: { n: Math.abs(after) } };
    }
    return null;
  },

  (ctx) =>
    ctx.move.classification === Classification.MISS && ctx.move.bestMove
      ? { key: 'explain.missedPunish', params: { best: ctx.move.bestMove.san } }
      : null,

  (ctx) => {
    const reply = ctx.opponentBestReply;
    if (!NEGATIVE.has(ctx.move.classification) || !reply?.captured) return null;
    const gained = ctx.move.captured ? PIECE_VALUES[ctx.move.captured] : 0;
    // A recapture after a fair trade is not "losing" a piece.
    if (PIECE_VALUES[reply.captured] < 3 || PIECE_VALUES[reply.captured] <= gained) return null;
    return {
      key: 'explain.allowsCapture',
      params: { reply: reply.san, piece: pieceParam(reply.captured) },
    };
  },

  (ctx) => {
    const best = ctx.move.bestMove;
    if (ctx.move.isBest || !NEGATIVE.has(ctx.move.classification) || !best?.captured) return null;
    if (PIECE_VALUES[best.captured] < 3 || best.captured === ctx.move.captured) return null;
    return {
      key: 'explain.missedCapture',
      params: { best: best.san, piece: pieceParam(best.captured) },
    };
  },

  (ctx) =>
    !ctx.move.isBest && ctx.move.classification !== Classification.BEST && ctx.move.bestMove
      ? { key: 'explain.bestWas', params: { best: ctx.move.bestMove.san } }
      : null,

  (ctx) =>
    NEGATIVE.has(ctx.move.classification)
      ? {
          key: 'explain.evalChange',
          params: {
            before: formatScore(ctx.move.scoreBefore),
            after: formatScore(ctx.move.scoreAfter),
          },
        }
      : null,
];

/**
 * @param {{ move: object, opponentBestReply: { san: string, captured: string | null } | null }} ctx
 * @returns {{ key: string, params: object }[]}
 */
export function buildExplanation(ctx) {
  const headline = {
    key: `explain.headline.${ctx.move.classification}`,
    params: { move: ctx.move.san },
  };
  return [headline, ...RULES.map((rule) => rule(ctx)).filter(Boolean)];
}
