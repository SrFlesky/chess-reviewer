import { describe, expect, it } from 'vitest';
import { analyzeGame } from '../src/features/analysis/domain/analyzeGame.js';
import { Classification } from '../src/features/analysis/domain/classification.js';

/**
 * Fake engine: always suggests the first legal move from a table, with a
 * scripted score (side-to-move perspective) per FEN prefix.
 */
function createFakeEngine(table) {
  return {
    analyze: async (fen) => {
      const entry = table.find(([prefix]) => fen.startsWith(prefix));
      const [, lines] = entry ?? [null, [{ score: { cp: 20, mate: null }, pv: ['a2a3'] }]];
      return {
        depth: 10,
        bestMove: lines[0].pv[0],
        lines: lines.map((l, i) => ({ multipv: i + 1, ...l })),
      };
    },
  };
}

const SCHOLARS_MATE = '1. e4 e5 2. Qh5 Nc6 3. Bc4 Nf6 4. Qxf7# 1-0';

describe('analyzeGame (fake engine)', () => {
  it('flags Nf6 as a blunder that allows mate and Qxf7# as best', async () => {
    const engine = createFakeEngine([
      // Position after 3.Bc4 (black to move): best is g6, black is fine.
      [
        'r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3',
        [
          { score: { cp: -30, mate: null }, pv: ['g7g6'] },
          { score: { cp: -40, mate: null }, pv: ['d8e7'] },
        ],
      ],
      // After 3...Nf6 (white to move): white mates in 1.
      ['r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3', [{ score: { cp: null, mate: 1 }, pv: ['h5f7'] }]],
    ]);

    const progress = [];
    const result = await analyzeGame({ pgn: SCHOLARS_MATE }, engine, {
      depth: 10,
      onUpdate: ({ done, total, moves }) => progress.push([done, total, moves.length]),
    });

    expect(result.moves).toHaveLength(7);
    expect(progress[0]).toEqual([1, 8, 0]);
    expect(progress.at(-1)).toEqual([8, 8, 7]);

    const nf6 = result.moves[5];
    expect(nf6.san).toBe('Nf6');
    expect(nf6.classification).toBe(Classification.BLUNDER);
    expect(nf6.bestMove.san).toBe('g6');
    expect(nf6.explanation.map((e) => e.key)).toEqual(
      expect.arrayContaining(['explain.headline.blunder', 'explain.allowsMate', 'explain.bestWas']),
    );

    const mate = result.moves[6];
    expect(mate.isBest).toBe(true);
    expect(mate.givesCheckmate).toBe(true);
    expect(mate.explanation[1].key).toBe('explain.checkmate');

    expect(result.summary.w.moves).toBe(4);
    expect(result.summary.b.counts.blunder).toBe(1);
    expect(result.positions.at(-1).score.checkmate).toBe(true);
  });
});
