import { AppError, ErrorCodes } from '../../shared/errors/AppError.js';

const MAX_INPUT_LENGTH = 100_000;

export function createGameImportService({ providers }) {
  return {
    /**
     * @param {unknown} input a game URL or a PGN
     */
    async importGame(input) {
      if (typeof input !== 'string' || input.trim().length === 0 || input.length > MAX_INPUT_LENGTH) {
        throw new AppError(ErrorCodes.INVALID_INPUT, 400, 'Input must be a non-empty string');
      }
      const provider = providers.find((p) => p.canHandle(input));
      if (!provider) throw new AppError(ErrorCodes.UNSUPPORTED_SOURCE, 400, 'Unsupported game source');
      return provider.fetchGame(input.trim());
    },
  };
}
