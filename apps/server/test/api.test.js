import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { createApp } from '../src/app.js';
import { encodeTcn } from '../src/features/game-import/providers/chesscom/tcn.js';
import { SAMPLE_PGN } from './fixtures.js';

const config = {
  port: 0,
  corsOrigin: '*',
  userAgent: 'test',
  httpTimeoutMs: 1000,
  cacheTtlMs: 1000,
  rateLimit: { windowMs: 60_000, max: 100 },
};

const jsonResponse = (body, status = 200) => new Response(JSON.stringify(body), { status });

describe('POST /api/games/import', () => {
  it('imports a pasted PGN', async () => {
    const res = await request(createApp({ config })).post('/api/games/import').send({ input: SAMPLE_PGN });
    expect(res.status).toBe(200);
    expect(res.body.game).toMatchObject({ source: 'pgn', moveCount: 7, result: '1-0' });
    expect(res.body.game.white).toEqual({ name: 'alice', rating: 1200 });
  });

  it('rejects an invalid PGN with a translatable code', async () => {
    const res = await request(createApp({ config })).post('/api/games/import').send({ input: '1. e4 Kxz9' });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('INVALID_PGN');
  });

  it('rejects unsupported URLs', async () => {
    const res = await request(createApp({ config }))
      .post('/api/games/import')
      .send({ input: 'https://example.com/game/1' });
    expect(res.body.error.code).toBe('UNSUPPORTED_SOURCE');
  });

  it('imports a Lichess game', async () => {
    const fetchImpl = vi.fn(async () => new Response(SAMPLE_PGN));
    const res = await request(createApp({ config, fetchImpl }))
      .post('/api/games/import')
      .send({ input: 'https://lichess.org/AbCd1234/white' });
    expect(res.status).toBe(200);
    expect(fetchImpl.mock.calls[0][0]).toContain('https://lichess.org/game/export/AbCd1234');
    expect(res.body.game.source).toBe('lichess');
  });

  it('imports a Chess.com game from the monthly archive', async () => {
    const fetchImpl = vi.fn(async (url) => {
      if (url.includes('/callback/live/game/111')) {
        return jsonResponse({ game: { pgnHeaders: { White: 'Alice', Black: 'bob', Date: '2026.12.20' } } });
      }
      if (url === 'https://api.chess.com/pub/player/alice/games/2026/12') {
        return jsonResponse({ games: [{ url: 'https://www.chess.com/game/live/111', pgn: SAMPLE_PGN }] });
      }
      return jsonResponse({}, 404);
    });
    const res = await request(createApp({ config, fetchImpl }))
      .post('/api/games/import')
      .send({ input: 'https://www.chess.com/game/live/111' });
    expect(res.status).toBe(200);
    expect(res.body.game).toMatchObject({ source: 'chesscom', moveCount: 7 });
  });

  it('falls back to the TCN move list when the archive is not updated yet', async () => {
    const moveList = encodeTcn([
      { from: 'e2', to: 'e4' },
      { from: 'e7', to: 'e5' },
    ]);
    const fetchImpl = vi.fn(async (url) => {
      if (url.includes('/callback/live/game/222')) {
        return jsonResponse({ game: { moveList, pgnHeaders: { White: 'a', Black: 'b', Date: '2026.12.20' } } });
      }
      return jsonResponse({ games: [] });
    });
    const res = await request(createApp({ config, fetchImpl }))
      .post('/api/games/import')
      .send({ input: 'https://www.chess.com/game/live/222' });
    expect(res.status).toBe(200);
    expect(res.body.game.moveCount).toBe(2);
  });

  it('maps upstream 429 to UPSTREAM_RATE_LIMITED', async () => {
    const fetchImpl = vi.fn(async () => new Response('', { status: 429 }));
    const res = await request(createApp({ config, fetchImpl }))
      .post('/api/games/import')
      .send({ input: 'https://lichess.org/AbCd1234' });
    expect(res.status).toBe(503);
    expect(res.body.error.code).toBe('UPSTREAM_RATE_LIMITED');
  });

  it('applies its own rate limit', async () => {
    const app = createApp({ config: { ...config, rateLimit: { windowMs: 60_000, max: 1 } } });
    await request(app).post('/api/games/import').send({ input: SAMPLE_PGN });
    const res = await request(app).post('/api/games/import').send({ input: SAMPLE_PGN });
    expect(res.status).toBe(429);
    expect(res.body.error.code).toBe('RATE_LIMITED');
  });
});

describe('normalizeGame placeholders', () => {
  it('replaces "?" player names with White/Black', async () => {
    const res = await request(createApp({ config })).post('/api/games/import').send({ input: '1. e4 e5' });
    expect(res.body.game.white.name).toBe('White');
    expect(res.body.game.date).toBeNull();
  });
});
