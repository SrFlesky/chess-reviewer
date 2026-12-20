import { describe, expect, it } from 'vitest';
import { parseBestMove, parseInfoLine } from '../src/features/engine/uciParser.js';

describe('uciParser', () => {
  it('parses cp lines with multipv', () => {
    const info = parseInfoLine(
      'info depth 14 seldepth 20 multipv 2 score cp -35 nodes 100 nps 1 hashfull 1 time 5 pv e7e5 g1f3 b8c6',
    );
    expect(info).toEqual({
      depth: 14,
      multipv: 2,
      score: { cp: -35, mate: null },
      pv: ['e7e5', 'g1f3', 'b8c6'],
    });
  });

  it('parses mate scores', () => {
    expect(parseInfoLine('info depth 5 multipv 1 score mate -2 pv h5f7').score).toEqual({ cp: null, mate: -2 });
  });

  it('ignores bounds and non-pv lines', () => {
    expect(parseInfoLine('info depth 10 score cp 20 lowerbound pv e2e4')).toBeNull();
    expect(parseInfoLine('info string NNUE evaluation enabled')).toBeNull();
  });

  it('parses bestmove', () => {
    expect(parseBestMove('bestmove e2e4 ponder e7e5')).toBe('e2e4');
    expect(parseBestMove('bestmove (none)')).toBeNull();
  });
});
