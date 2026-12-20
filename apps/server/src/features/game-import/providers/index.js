import { createChesscomProvider } from './chesscom/chesscomProvider.js';
import { createLichessProvider } from './lichess/lichessProvider.js';
import { createPgnProvider } from './pgn/pgnProvider.js';

/**
 * Provider registry. To support a new site, create a provider with
 * `{ id, canHandle(input), fetchGame(input) }` and add it here.
 * Order matters: the PGN provider is the catch-all and goes last.
 */
export function createProviders(deps) {
  return [createChesscomProvider(deps), createLichessProvider(deps), createPgnProvider(deps)];
}
