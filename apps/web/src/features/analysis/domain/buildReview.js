import { Chess } from 'chess.js';
import { gameAccuracy, moveAccuracy, averageCentipawnLoss } from './accuracy.js';
import { Classification, CLASSIFICATION_ORDER, classifyMove } from './classification.js';
import { estimateElo } from './eloEstimate.js';
import { buildExplanation } from './explanations.js';
import { capturedPieceByUci, isSacrifice, uciLineToSan } from './material.js';
import { MATE_CP, forColor, scoreToCp, scoreToWinPercent, toWhitePerspective } from './score.js';

const PV_PREVIEW_PLIES = 8;

/**
 * Replay a PGN and list every position (ply 0 = initial position) and move.
 * @param {string} pgn
 */
export function extractPositions(pgn) {
  const chess = new Chess();
  chess.loadPgn(pgn);
  const history = chess.history({ verbose: true });
  const initialFen = history[0]?.before ?? chess.fen();

  const replay = new Chess(initialFen);
  const positions = [describePosition(replay)];
  const moves = history.map((move, index) => {
    replay.move(move.san);
    positions.push(describePosition(replay));
    return {
      ply: index + 1,
      moveNumber: Number(move.before.split(' ')[5]),
      color: move.color,
      san: move.san,
      uci: `${move.from}${move.to}${move.promotion ?? ''}`,
      from: move.from,
      to: move.to,
      piece: move.piece,
      captured: move.captured ?? null,
      promotion: move.promotion ?? null,
      fenBefore: move.before,
      fenAfter: move.after,
    };
  });
  return { positions, moves };
}

function describePosition(chess) {
  let terminal = null;
  if (chess.isCheckmate()) terminal = 'checkmate';
  else if (chess.isDraw() || chess.isStalemate()) terminal = 'draw';
  return {
    fen: chess.fen(),
    sideToMove: chess.turn(),
    terminal,
    legalMoves: chess.moves().length,
  };
}

/** Score of a terminal position, white's perspective. */
function terminalScore(position) {
  if (position.terminal === 'checkmate') {
    return {
      cp: position.sideToMove === 'w' ? -MATE_CP : MATE_CP,
      mate: null,
      checkmate: true,
    };
  }
  return { cp: 0, mate: null };
}

/**
 * Attach normalized engine lines to a position.
 * @param {object} position from extractPositions
 * @param {import('../../engine/stockfishEngine.js').EngineResult | null} engineResult
 */
export function evaluatePosition(position, engineResult) {
  if (position.terminal || !engineResult || engineResult.lines.length === 0) {
    return {
      ...position,
      depth: engineResult?.depth ?? 0,
      score: terminalScore(position),
      lines: [],
    };
  }
  const lines = engineResult.lines.map((line) => {
    const score = toWhitePerspective(line.score, position.sideToMove);
    return {
      uci: line.pv[0],
      san: uciLineToSan(position.fen, line.pv, 1)[0] ?? line.pv[0],
      line: uciLineToSan(position.fen, line.pv, PV_PREVIEW_PLIES),
      captured: capturedPieceByUci(position.fen, line.pv[0]),
      score,
      win: scoreToWinPercent(score),
    };
  });
  return {
    ...position,
    depth: engineResult.depth,
    score: lines[0].score,
    lines,
  };
}

/**
 * Pure function: review ONE move. Needs the positions before/after it and the
 * previous review (for "miss" detection). Used incrementally while analyzing.
 * @param {ReturnType<typeof extractPositions>['moves'][number]} move
 * @param {ReturnType<typeof evaluatePosition>} before
 * @param {ReturnType<typeof evaluatePosition>} after
 * @param {object | null} previousReview
 */
export function buildMoveReview(move, before, after, previousReview) {
  const { color } = move;
  const winBefore = forColor(scoreToWinPercent(before.score), color, 50);
  const winAfter = forColor(scoreToWinPercent(after.score), color, 50);
  const topLine = before.lines[0] ?? null;
  const isBest = topLine?.uci === move.uci || before.legalMoves === 1;
  const winLoss = isBest ? 0 : Math.max(0, winBefore - winAfter);
  const cpLoss = isBest
    ? 0
    : Math.max(0, forColor(scoreToCp(before.score), color) - forColor(scoreToCp(after.score), color));

  const secondLine = before.lines[1];
  const secondBestGap =
    topLine && secondLine ? forColor(topLine.win, color, 50) - forColor(secondLine.win, color, 50) : null;

  const classification = classifyMove({
    winLoss,
    winBefore,
    winAfter,
    isBestMove: isBest,
    secondBestGap: before.legalMoves > 1 ? secondBestGap : null,
    isSacrifice: isSacrifice(move),
    previousOpponentClassification: previousReview?.classification ?? null,
  });

  const review = {
    ...move,
    scoreBefore: before.score,
    scoreAfter: after.score,
    winBefore,
    winAfter,
    winLoss,
    cpLoss,
    accuracy: moveAccuracy(winLoss),
    classification,
    isBest,
    givesCheckmate: after.terminal === 'checkmate',
    bestMove: topLine ? { uci: topLine.uci, san: topLine.san, captured: topLine.captured } : null,
    alternatives: before.lines.map((line) => ({ ...line, isPlayed: line.uci === move.uci })),
  };
  const reply = after.lines[0];
  review.explanation = buildExplanation({
    move: review,
    opponentBestReply: reply ? { san: reply.san, captured: reply.captured } : null,
  });
  return review;
}

/** All reviews at once (positions.length must be moves.length + 1). */
export function buildMoveReviews(positions, moves) {
  const reviews = [];
  moves.forEach((move, index) => {
    reviews.push(buildMoveReview(move, positions[index], positions[index + 1], reviews[index - 1] ?? null));
  });
  return reviews;
}

/** Per-player summary: accuracy, ACPL, classification counts and estimated Elo. */
export function buildSummary(reviews) {
  const forPlayer = (color) => {
    const own = reviews.filter((r) => r.color === color);
    const counts = Object.fromEntries(CLASSIFICATION_ORDER.map((c) => [c, 0]));
    own.forEach((r) => {
      counts[r.classification] += 1;
    });
    const accuracy = gameAccuracy(own.map((r) => r.winLoss));
    return {
      accuracy,
      acpl: averageCentipawnLoss(own.map((r) => r.cpLoss)),
      counts,
      moves: own.length,
      estimatedElo: estimateElo({ acpl: averageCentipawnLoss(own.map((r) => r.cpLoss)), movesPlayed: own.length }),
    };
  };
  return { w: forPlayer('w'), b: forPlayer('b') };
}

export { Classification };
