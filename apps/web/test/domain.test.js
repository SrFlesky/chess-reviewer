import { describe, expect, it } from 'vitest';
import { gameAccuracy, moveAccuracy } from '../src/features/analysis/domain/accuracy.js';
import { Classification, classifyMove } from '../src/features/analysis/domain/classification.js';
import { accuracyEloModel, estimateElo } from '../src/features/analysis/domain/eloEstimate.js';
import { isSacrifice } from '../src/features/analysis/domain/material.js';
import {
  cpToWinPercent,
  formatScore,
  scoreToWinPercent,
  toWhitePerspective,
} from '../src/features/analysis/domain/score.js';

const baseCtx = {
  winLoss: 0,
  winBefore: 50,
  winAfter: 50,
  isBestMove: false,
  secondBestGap: null,
  isSacrifice: false,
  previousOpponentClassification: null,
};

describe('score', () => {
  it('flips perspective when black is to move', () => {
    expect(toWhitePerspective({ cp: 50, mate: null }, 'b')).toEqual({
      cp: -50,
      mate: null,
    });
    expect(toWhitePerspective({ cp: null, mate: 3 }, 'b')).toEqual({
      cp: null,
      mate: -3,
    });
  });
  it('maps cp to a symmetric win percentage', () => {
    expect(cpToWinPercent(0)).toBe(50);
    expect(cpToWinPercent(300) + cpToWinPercent(-300)).toBeCloseTo(100);
    expect(scoreToWinPercent({ cp: null, mate: -1 })).toBe(0);
  });
  it('formats scores', () => {
    expect(formatScore({ cp: 46, mate: null })).toBe('+0.46');
    expect(formatScore({ cp: -120, mate: null })).toBe('-1.20');
    expect(formatScore({ cp: null, mate: -2 })).toBe('-M2');
  });
});

describe('classifyMove', () => {
  it.each([
    [0.5, Classification.BEST],
    [1.5, Classification.EXCELLENT],
    [4, Classification.GOOD],
    [8, Classification.INACCURACY],
    [15, Classification.MISTAKE],
    [35, Classification.BLUNDER],
  ])('loss %s → %s', (winLoss, expected) => {
    expect(classifyMove({ ...baseCtx, winLoss, winAfter: 50 - winLoss })).toBe(expected);
  });

  it('awards brilliant to sound sacrifices', () => {
    expect(
      classifyMove({
        ...baseCtx,
        isBestMove: true,
        isSacrifice: true,
        winAfter: 70,
        winBefore: 70,
      }),
    ).toBe(Classification.BRILLIANT);
  });

  it('awards great to the only good move', () => {
    expect(
      classifyMove({
        ...baseCtx,
        isBestMove: true,
        secondBestGap: 30,
        winAfter: 55,
      }),
    ).toBe(Classification.GREAT);
  });

  it('marks a miss when the opponent blundered and it was not punished', () => {
    expect(
      classifyMove({
        ...baseCtx,
        winLoss: 25,
        winBefore: 85,
        winAfter: 60,
        previousOpponentClassification: Classification.BLUNDER,
      }),
    ).toBe(Classification.MISS);
  });
});

describe('accuracy & elo', () => {
  it('gives 100% for perfect moves and decays with loss', () => {
    expect(moveAccuracy(0)).toBeCloseTo(100, 0);
    expect(moveAccuracy(20)).toBeLessThan(moveAccuracy(5));
    expect(gameAccuracy([0, 0, 0])).toBe(100);
    expect(gameAccuracy([0, 0, 30])).toBeLessThan(gameAccuracy([0, 0, 3]));
  });
  it('estimates higher elo for higher accuracy', () => {
    expect(accuracyEloModel.estimate({ accuracy: 95 })).toBeGreaterThan(accuracyEloModel.estimate({ accuracy: 60 }));
    expect(estimateElo({ accuracy: 80, movesPlayed: 30 })).toEqual({ value: expect.any(Number), confidence: 'high' });
  });
});

describe('isSacrifice', () => {
  it('detects a bishop offered to a pawn', () => {
    // After 1.e4 e5 2.Bc4 Nc6 3.Bxf7+?? the bishop can be taken by the king.
    const fenAfter = 'r1bqkbnr/pppp1Bpp/2n5/4p3/4P3/8/PPPP1PPP/RNBQK1NR b KQkq - 0 3';
    expect(
      isSacrifice({
        fenAfter,
        to: 'f7',
        piece: 'b',
        captured: 'p',
        color: 'w',
      }),
    ).toBe(true);
  });
  it('does not flag an equal trade', () => {
    const fenAfter = 'rnbqkb1r/pppp1ppp/5n2/4N3/4P3/8/PPPP1PPP/RNBQKB1R b KQkq - 0 3';
    expect(
      isSacrifice({
        fenAfter,
        to: 'e5',
        piece: 'n',
        captured: 'p',
        color: 'w',
      }),
    ).toBe(false);
  });
});
