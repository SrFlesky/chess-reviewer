import { normalizeGame } from '../../domain/normalizeGame.js';

/** Raw PGN pasted by the user. Anything that is not a URL ends up here. */
export function createPgnProvider() {
  return {
    id: 'pgn',
    canHandle: (input) => !/^https?:\/\//i.test(input.trim()),
    fetchGame: async (input) => normalizeGame(input, { source: 'pgn' }),
  };
}
