/**
 * Centralized runtime configuration. Every value can be overridden with an
 * environment variable so the server stays twelve-factor friendly.
 */
import { fileURLToPath } from 'node:url';

const DEFAULT_STATIC_DIR = fileURLToPath(new URL('../../../web/dist', import.meta.url));

const toInt = (value, fallback) => {
  const parsed = Number.parseInt(value ?? '', 10);
  return Number.isNaN(parsed) ? fallback : parsed;
};

export const config = Object.freeze({
  port: toInt(process.env.PORT, 3001),
  corsOrigin: process.env.CORS_ORIGIN ?? 'http://localhost:5173',
  /** Identify ourselves to third-party APIs (Chess.com asks for contact info). */
  userAgent: process.env.USER_AGENT ?? 'chess-game-review/0.1 (personal project; contact: set USER_AGENT env var)',
  httpTimeoutMs: toInt(process.env.HTTP_TIMEOUT_MS, 10_000),
  cacheTtlMs: toInt(process.env.CACHE_TTL_MS, 10 * 60 * 1000),
  /** Folder with the built frontend to serve in production (served only if it exists). */
  staticDir: process.env.STATIC_DIR ?? DEFAULT_STATIC_DIR,
  rateLimit: {
    windowMs: toInt(process.env.RATE_LIMIT_WINDOW_MS, 60_000),
    max: toInt(process.env.RATE_LIMIT_MAX, 30),
  },
});
