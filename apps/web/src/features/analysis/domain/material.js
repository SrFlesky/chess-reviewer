import { Chess } from 'chess.js';

export const PIECE_VALUES = Object.freeze({
  p: 1,
  n: 3,
  b: 3,
  r: 5,
  q: 9,
  k: 0,
});

const opposite = (color) => (color === 'w' ? 'b' : 'w');

/**
 * Heuristic sacrifice detection: after the move, the piece that moved can be
 * taken by the opponent and the trade loses at least 2 points of material
 * (taking into account what the move captured).
 *
 * @param {{ fenAfter: string, to: string, piece: string, captured?: string, promotion?: string, color: 'w'|'b' }} move
 */
export function isSacrifice(move) {
  if (move.piece === 'p' || move.piece === 'k' || move.promotion) return false;

  const chess = new Chess(move.fenAfter);
  const enemy = opposite(move.color);
  const attackers = chess.attackers(move.to, enemy);
  if (attackers.length === 0) return false;

  const movedValue = PIECE_VALUES[move.piece];
  const capturedValue = move.captured ? PIECE_VALUES[move.captured] : 0;
  const cheapestAttacker = Math.min(...attackers.map((square) => PIECE_VALUES[chess.get(square).type] || 100));
  const defended = chess.attackers(move.to, move.color).length > 0;

  const exposedLoss = defended ? movedValue - cheapestAttacker : movedValue;
  return exposedLoss - capturedValue >= 2;
}

/** Piece captured by a UCI move on a given position (or null). */
export function capturedPieceByUci(fen, uci) {
  try {
    const chess = new Chess(fen);
    const move = chess.move({
      from: uci.slice(0, 2),
      to: uci.slice(2, 4),
      promotion: uci[4],
    });
    return move.captured ?? null;
  } catch {
    return null;
  }
}

/** Convert a UCI line to SAN, stopping at the first illegal move. */
export function uciLineToSan(fen, uciMoves, maxMoves = uciMoves.length) {
  const chess = new Chess(fen);
  const san = [];
  for (const uci of uciMoves.slice(0, maxMoves)) {
    try {
      san.push(
        chess.move({
          from: uci.slice(0, 2),
          to: uci.slice(2, 4),
          promotion: uci[4],
        }).san,
      );
    } catch {
      break;
    }
  }
  return san;
}
