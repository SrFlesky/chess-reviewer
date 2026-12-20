/**
 * Calibration data: Chess.com Game Review results vs. our per-move win% losses
 * (Stockfish 18 lite, depth 15). Used to fit GAME_ACCURACY_MODEL and accuracyEloModel.
 * Add more games here to improve the fit.
 */
export const CHESSCOM_CALIBRATION = [
  {
    game: 'https://www.chess.com/game/live/190201700254',
    player: 'SrFlesky',
    chesscom: {
      accuracy: 94.89,
      elo: 2050,
    },
    winLosses: [
      0.46, 0.28, 1.01, 0, 0, 1.56, 2.57, 0, 0.09, 2.27, 4.87, 0, 0, 0.82, 1.92, 0.46, 3.49, 2.56, 0, 0, 4.54, 0, 0,
      3.54, 0.06, 0, 1.03, 5.05, 0.61, 0.31,
    ],
  },
  {
    game: 'https://www.chess.com/game/live/190201700254',
    player: 'SanPedrochess',
    chesscom: {
      accuracy: 87.43,
      elo: 1950,
    },
    winLosses: [
      0, 0, 0, 0, 0.09, 3.21, 0, 2.93, 2.36, 0, 1.93, 2.66, 1.09, 0.46, 0.37, 1.28, 4.58, 6.43, 0, 2.12, 22.6, 0, 0, 0,
      0, 0, 1.33, 6.76, 2.05,
    ],
  },
  {
    game: 'https://www.chess.com/game/live/190203318112',
    player: 'dmpandian',
    chesscom: {
      accuracy: 56.54,
      elo: 650,
    },
    winLosses: [
      0.46, 1.1, 0, 3.13, 2.3, 1.66, 3.04, 7.44, 0, 0, 5.37, 15.55, 4.39, 0, 0, 12.75, 2.02, 0, 0, 10.12, 3.04, 10.48,
      0, 21.03, 0, 18.25, 0, 0, 0, 54.31, 14.68,
    ],
  },
  {
    game: 'https://www.chess.com/game/live/190203318112',
    player: 'SrFlesky',
    chesscom: {
      accuracy: 52.6,
      elo: 600,
    },
    winLosses: [
      0, 0.28, 0, 1.75, 4.05, 0.28, 5.52, 12.71, 0, 0, 2.2, 21.04, 3.06, 0, 6.2, 0.46, 0, 12.52, 0.89, 10.2, 3.68, 0, 0,
      0, 13.23, 14.91, 9.81, 7.85, 12.77, 0, 0,
    ],
  },
  {
    game: 'https://www.chess.com/game/live/188456225272',
    player: 'SrFlesky',
    chesscom: {
      accuracy: 61.08,
      elo: null,
    },
    winLosses: [
      0.46, 0, 1.83, 0.64, 0, 10.15, 0, 0, 0, 2.2, 5.61, 7.3, 0, 0, 9.48, 6.92, 4.33, 2.74, 1.15, 0, 10.85, 0, 0, 8.02,
      13.43, 6.26, 13.56,
    ],
  },
  {
    game: 'https://www.chess.com/game/live/188456225272',
    player: 'fhill',
    chesscom: {
      accuracy: 71.26,
      elo: null,
    },
    winLosses: [
      1.1, 0, 0, 3.39, 3.72, 1.2, 4.5, 0.27, 0, 0, 1.01, 0, 4.72, 0, 0, 0, 0, 0, 8.09, 10.85, 12.31, 1.57, 4.33, 17.38,
      0, 0, 0,
    ],
  },
];
