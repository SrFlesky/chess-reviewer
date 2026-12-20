/**
 * Error with an HTTP status and a stable, translatable error code.
 * The frontend maps `code` to a localized message.
 */
export class AppError extends Error {
  /**
   * @param {string} code machine readable code, e.g. "GAME_NOT_FOUND"
   * @param {number} status HTTP status
   * @param {string} [message] developer-facing message
   */
  constructor(code, status = 400, message = code) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.status = status;
  }
}

export const ErrorCodes = Object.freeze({
  INVALID_INPUT: 'INVALID_INPUT',
  UNSUPPORTED_SOURCE: 'UNSUPPORTED_SOURCE',
  INVALID_PGN: 'INVALID_PGN',
  GAME_NOT_FOUND: 'GAME_NOT_FOUND',
  UPSTREAM_ERROR: 'UPSTREAM_ERROR',
  UPSTREAM_RATE_LIMITED: 'UPSTREAM_RATE_LIMITED',
  RATE_LIMITED: 'RATE_LIMITED',
  INTERNAL: 'INTERNAL',
});
