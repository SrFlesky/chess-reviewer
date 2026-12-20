import { normalizeGame } from '../../domain/normalizeGame.js';
import { parseLichessGameId } from './lichessUrl.js';

/** Lichess exposes a public, documented export endpoint per game. */
export function createLichessProvider({ http }) {
  return {
    id: 'lichess',
    canHandle: (input) => parseLichessGameId(input) !== null,
    fetchGame: async (input) => {
      const id = parseLichessGameId(input);
      const pgn = await http.getText(
        `https://lichess.org/game/export/${id}?clocks=false&evals=false&literate=false`,
        'application/x-chess-pgn',
      );
      return normalizeGame(pgn, { source: 'lichess', url: `https://lichess.org/${id}` });
    },
  };
}
