import { Chess } from 'chess.js';
import { describe, expect, it } from 'vitest';
import { decodeTcn, encodeTcn } from '../src/features/game-import/providers/chesscom/tcn.js';

describe('TCN codec', () => {
  it('round-trips a full game including castling', () => {
    const chess = new Chess();
    chess.loadPgn('1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. O-O Nf6 5. d3 O-O');
    const moves = chess.history({ verbose: true }).map(({ from, to }) => ({ from, to }));
    expect(decodeTcn(encodeTcn(moves))).toEqual(moves);
  });

  it('decodes "mC" as e2e4', () => {
    expect(decodeTcn('mC')).toEqual([{ from: 'e2', to: 'e4' }]);
  });

  it('round-trips promotions with captures', () => {
    const moves = [
      { from: 'b7', to: 'a8', promotion: 'q' },
      { from: 'g2', to: 'g1', promotion: 'n' },
      { from: 'c7', to: 'd8', promotion: 'r' },
    ];
    expect(decodeTcn(encodeTcn(moves))).toEqual(moves);
  });
});
