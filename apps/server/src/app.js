import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import cors from 'cors';
import express from 'express';
import { rateLimit } from 'express-rate-limit';
import helmet from 'helmet';
import { config as defaultConfig } from './config/env.js';
import { createGameImportFeature } from './features/game-import/index.js';
import { createHealthRouter } from './features/health/index.js';
import { createMemoryCache } from './shared/cache/memoryCache.js';
import { ErrorCodes } from './shared/errors/AppError.js';
import { createHttpClient } from './shared/http/safeFetch.js';
import { errorHandler, notFoundHandler } from './shared/middleware/errorHandler.js';

/**
 * Build the Express app. Dependencies are injectable so tests can pass a fake fetch.
 * New features: create `features/<name>/index.js` returning a router and mount it here.
 */
export function createApp({ config = defaultConfig, fetchImpl } = {}) {
  const app = express();
  const http = createHttpClient({ userAgent: config.userAgent, timeoutMs: config.httpTimeoutMs, fetchImpl });
  const cache = createMemoryCache({ ttlMs: config.cacheTtlMs });

  app.disable('x-powered-by');
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          // Stockfish runs as WebAssembly inside a Web Worker.
          'script-src': ["'self'", "'wasm-unsafe-eval'"],
          'worker-src': ["'self'", 'blob:'],
          'img-src': ["'self'", 'data:'],
        },
      },
    }),
  );
  app.use(cors({ origin: config.corsOrigin }));
  app.use(express.json({ limit: '200kb' }));

  const apiLimiter = rateLimit({
    windowMs: config.rateLimit.windowMs,
    limit: config.rateLimit.max,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    handler: (_req, res) =>
      res.status(429).json({ error: { code: ErrorCodes.RATE_LIMITED, message: 'Too many requests' } }),
  });

  app.use('/api/health', createHealthRouter());
  app.use('/api/games', apiLimiter, createGameImportFeature({ http, cache }).router);

  if (config.staticDir && existsSync(config.staticDir)) {
    const root = resolve(config.staticDir);
    app.use(express.static(root));
    app.get(/^(?!\/api\/).*/, (_req, res) => res.sendFile(resolve(root, 'index.html')));
  }

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
