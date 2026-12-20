/**
 * Chess.com stores moves in "TCN": two characters per move, each character is
 * an index into this alphabet (0-63 = squares a1..h8, higher = promotions/drops).
 */
const ALPHABET = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!?{~}(^)[_]@#$,./&-*++=';
const PROMOTION_PIECES = 'qnrbkp';
const FILES = 'abcdefgh';

const indexToSquare = (index) => `${FILES[index % 8]}${Math.floor(index / 8) + 1}`;

/**
 * @param {string} tcn
 * @returns {{ from: string, to: string, promotion?: string }[]}
 */
export function decodeTcn(tcn) {
  const moves = [];
  for (let i = 0; i + 1 < tcn.length; i += 2) {
    const fromIndex = ALPHABET.indexOf(tcn[i]);
    let toIndex = ALPHABET.indexOf(tcn[i + 1]);
    if (fromIndex < 0 || toIndex < 0) throw new Error(`Invalid TCN character at ${i}`);

    const move = { from: indexToSquare(fromIndex) };
    if (toIndex > 63) {
      move.promotion = PROMOTION_PIECES[Math.floor((toIndex - 64) / 3)];
      const direction = ((toIndex - 1) % 3) - 1; // -1 left capture, 0 push, 1 right capture
      toIndex = fromIndex + (fromIndex < 16 ? -8 : 8) + direction;
    }
    move.to = indexToSquare(toIndex);
    moves.push(move);
  }
  return moves;
}

/** Inverse of decodeTcn (used in tests and handy for future features). */
export function encodeTcn(moves) {
  const squareToIndex = (square) => FILES.indexOf(square[0]) + (Number(square[1]) - 1) * 8;
  return moves
    .map(({ from, to, promotion }) => {
      const fromIndex = squareToIndex(from);
      if (!promotion) return ALPHABET[fromIndex] + ALPHABET[squareToIndex(to)];
      const direction = squareToIndex(to) - fromIndex - (fromIndex < 16 ? -8 : 8);
      const code = 64 + PROMOTION_PIECES.indexOf(promotion) * 3 + direction + 1;
      return ALPHABET[fromIndex] + ALPHABET[code];
    })
    .join('');
}
