import { Chess } from 'chess.js';
import { AppError, ErrorCodes } from '../../../shared/errors/AppError.js';

const MAX_PGN_LENGTH = 100_000;

/** chess.js fills unknown headers with "?"; treat those as missing. */
const known = (value) => (value && !/^\?+$/.test(value) && !value.includes('??') ? value : null);

const toRating = (value) => {
  const n = Number.parseInt(value ?? '', 10);
  return Number.isNaN(n) ? null : n;
};

/**
 * Validate a PGN and turn it into the normalized game DTO shared by every provider.
 * Keeping one DTO means the frontend never needs to know where a game came from.
 *
 * @param {string} pgn
 * @param {{ source: 'chesscom' | 'lichess' | 'pgn', url?: string | null }} origin
 */
export function normalizeGame(pgn, { source, url = null }) {
  if (typeof pgn !== 'string' || pgn.trim().length === 0 || pgn.length > MAX_PGN_LENGTH) {
    throw new AppError(ErrorCodes.INVALID_PGN, 400, 'PGN is empty or too long');
  }

  const chess = new Chess();
  try {
    chess.loadPgn(pgn);
  } catch {
    throw new AppError(ErrorCodes.INVALID_PGN, 400, 'PGN could not be parsed');
  }

  const headers = chess.getHeaders();
  const moveCount = chess.history().length;
  if (moveCount === 0) {
    throw new AppError(ErrorCodes.INVALID_PGN, 400, 'PGN contains no moves');
  }

  return {
    source,
    url,
    pgn: chess.pgn(),
    moveCount,
    white: { name: known(headers.White) ?? 'White', rating: toRating(headers.WhiteElo) },
    black: { name: known(headers.Black) ?? 'Black', rating: toRating(headers.BlackElo) },
    result: headers.Result ?? '*',
    date: known(headers.UTCDate) ?? known(headers.Date),
    timeControl: headers.TimeControl ?? null,
    event: known(headers.Event),
    opening: headers.Opening ?? null,
    termination: headers.Termination ?? null,
    initialFen: headers.FEN ?? null,
  };
}
