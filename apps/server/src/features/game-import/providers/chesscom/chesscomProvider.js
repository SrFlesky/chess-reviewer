import { Chess } from 'chess.js';
import { AppError, ErrorCodes } from '../../../../shared/errors/AppError.js';
import { normalizeGame } from '../../domain/normalizeGame.js';
import { parseChesscomGameUrl } from './chesscomUrl.js';
import { decodeTcn } from './tcn.js';

const pad = (n) => String(n).padStart(2, '0');

/** "2026.12.20" → [{year:2026, month:12}, {year:2027, month:1}] (games are archived by end date). */
function candidateMonths(pgnDate) {
  const match = /^(\d{4})\.(\d{2})/.exec(pgnDate ?? '');
  if (!match) return [];
  const year = Number(match[1]);
  const month = Number(match[2]);
  const next = month === 12 ? { year: year + 1, month: 1 } : { year, month: month + 1 };
  return [{ year, month }, next];
}

function buildPgnFromTcn(moveList, headers) {
  const chess = new Chess();
  for (const move of decodeTcn(moveList)) chess.move(move);
  Object.entries(headers ?? {}).forEach(([key, value]) => chess.setHeader(key, String(value)));
  return chess.pgn();
}

/**
 * Chess.com's public API (PubAPI) has no "game by ID" endpoint, so we:
 *  1. Read the game's metadata from the website callback (players + date).
 *  2. Look the game up in the player's monthly archive (official PubAPI) to get the PGN.
 *  3. Fall back to decoding the callback's TCN move list if the archive is not updated yet
 *     (PubAPI data is cached for up to ~24h).
 */
export function createChesscomProvider({ http, cache }) {
  const fetchArchive = (username, { year, month }) =>
    cache.wrap(`chesscom:archive:${username}:${year}-${month}`, () =>
      http.getJson(`https://api.chess.com/pub/player/${encodeURIComponent(username)}/games/${year}/${pad(month)}`),
    );

  async function findInArchives(id, usernames, months) {
    for (const username of usernames) {
      for (const month of months) {
        try {
          const archive = await fetchArchive(username.toLowerCase(), month);
          const game = archive.games?.find((g) => typeof g.url === 'string' && g.url.endsWith(`/${id}`));
          if (game?.pgn) return game.pgn;
        } catch (error) {
          if (error.code !== ErrorCodes.GAME_NOT_FOUND) throw error;
        }
      }
    }
    return null;
  }

  return {
    id: 'chesscom',
    canHandle: (input) => parseChesscomGameUrl(input) !== null,
    fetchGame: async (input) => {
      const { id, type } = parseChesscomGameUrl(input);
      const canonicalUrl = `https://www.chess.com/game/${type}/${id}`;

      const callback = await cache.wrap(`chesscom:callback:${type}:${id}`, () =>
        http.getJson(`https://www.chess.com/callback/${type}/game/${id}`),
      );
      const headers = callback?.game?.pgnHeaders ?? {};
      const usernames = [headers.White, headers.Black].filter(Boolean);
      if (usernames.length === 0) throw new AppError(ErrorCodes.GAME_NOT_FOUND, 404, 'Game metadata missing');

      const archivedPgn = await findInArchives(id, usernames, candidateMonths(headers.Date));
      if (archivedPgn) return normalizeGame(archivedPgn, { source: 'chesscom', url: canonicalUrl });

      if (callback.game?.moveList) {
        return normalizeGame(buildPgnFromTcn(callback.game.moveList, headers), {
          source: 'chesscom',
          url: canonicalUrl,
        });
      }
      throw new AppError(ErrorCodes.GAME_NOT_FOUND, 404, 'Game not found in archives');
    },
  };
}
