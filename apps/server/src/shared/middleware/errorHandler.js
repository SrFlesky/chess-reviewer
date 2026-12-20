import { AppError, ErrorCodes } from '../errors/AppError.js';

/** Express error middleware: never leaks stack traces to the client. */
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, _req, res, _next) {
  if (err instanceof AppError) {
    return res.status(err.status).json({ error: { code: err.code, message: err.message } });
  }
  if (err?.type === 'entity.too.large') {
    return res.status(413).json({ error: { code: ErrorCodes.INVALID_INPUT, message: 'Payload too large' } });
  }
  console.error('[unhandled]', err);
  return res.status(500).json({ error: { code: ErrorCodes.INTERNAL, message: 'Internal server error' } });
}

export function notFoundHandler(_req, res) {
  res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Route not found' } });
}
