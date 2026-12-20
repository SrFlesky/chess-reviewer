import { describe, expect, it } from 'vitest';
import { gameAccuracy } from '../src/features/analysis/domain/accuracy.js';
import { estimateElo } from '../src/features/analysis/domain/eloEstimate.js';
import { CHESSCOM_CALIBRATION } from './fixtures/chesscomCalibration.js';

/**
 * Guards the calibration: the models must stay close to Chess.com on the
 * reference games. Tolerances reflect that Chess.com's formula is private.
 */
describe('calibration against Chess.com', () => {
  it.each(CHESSCOM_CALIBRATION.map((entry) => [entry.player, entry]))('%s accuracy', (_player, entry) => {
    expect(Math.abs(gameAccuracy(entry.winLosses) - entry.chesscom.accuracy)).toBeLessThan(9);
  });

  it('keeps the overall accuracy error low', () => {
    const errors = CHESSCOM_CALIBRATION.map((e) => gameAccuracy(e.winLosses) - e.chesscom.accuracy);
    const rmse = Math.sqrt(errors.reduce((sum, e) => sum + e * e, 0) / errors.length);
    expect(rmse).toBeLessThan(6);
  });

  it.each(CHESSCOM_CALIBRATION.filter((e) => e.chesscom.elo).map((e) => [e.player, e]))(
    '%s estimated Elo',
    (_player, entry) => {
      const accuracy = gameAccuracy(entry.winLosses);
      const elo = estimateElo({ accuracy, movesPlayed: entry.winLosses.length }).value;
      expect(Math.abs(elo - entry.chesscom.elo)).toBeLessThan(400);
    },
  );
});
