import { describe, expect, it } from 'vitest';
import { parseChesscomGameUrl } from '../src/features/game-import/providers/chesscom/chesscomUrl.js';
import { parseLichessGameId } from '../src/features/game-import/providers/lichess/lichessUrl.js';

describe('parseChesscomGameUrl', () => {
  it.each([
    ['https://www.chess.com/game/live/123456789', { id: '123456789', type: 'live' }],
    ['https://www.chess.com/game/daily/987654', { id: '987654', type: 'daily' }],
    ['https://www.chess.com/game/123456789?move=10', { id: '123456789', type: 'live' }],
    ['https://chess.com/live/game/5555', { id: '5555', type: 'live' }],
    ['https://www.chess.com/analysis/game/live/42424242', { id: '42424242', type: 'live' }],
  ])('parses %s', (url, expected) => expect(parseChesscomGameUrl(url)).toEqual(expected));

  it.each(['https://evil.com/game/live/123', 'https://www.chess.com/member/hikaru', 'not a url'])('rejects %s', (url) =>
    expect(parseChesscomGameUrl(url)).toBeNull(),
  );
});

describe('parseLichessGameId', () => {
  it.each([
    ['https://lichess.org/AbCd1234', 'AbCd1234'],
    ['https://lichess.org/AbCd1234/black', 'AbCd1234'],
    ['https://lichess.org/AbCd1234WxYz', 'AbCd1234'],
  ])('parses %s', (url, expected) => expect(parseLichessGameId(url)).toBe(expected));

  it.each(['https://lichess.org/@/someone', 'https://lichess.org/study/abc', 'https://lichess.org.evil.com/AbCd1234'])(
    'rejects %s',
    (url) => expect(parseLichessGameId(url)).toBeNull(),
  );
});
