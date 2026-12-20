/**
 * Pure parsing of Stockfish UCI output lines. No side effects → easy to test.
 */

/**
 * Parse an "info ..." line. Returns null for lines without a score/pv
 * (e.g. "info string ..." or "info currmove ...").
 * @param {string} line
 * @returns {{ depth: number, multipv: number, score: { cp: number | null, mate: number | null }, pv: string[] } | null}
 */
export function parseInfoLine(line) {
  if (!line.startsWith('info ') || !line.includes(' pv ') || !line.includes(' score ')) return null;
  if (line.includes(' lowerbound') || line.includes(' upperbound')) return null;

  const tokens = line.split(/\s+/);
  const valueAfter = (key) => {
    const index = tokens.indexOf(key);
    return index >= 0 ? tokens[index + 1] : undefined;
  };

  const scoreIndex = tokens.indexOf('score');
  const scoreType = tokens[scoreIndex + 1];
  const scoreValue = Number.parseInt(tokens[scoreIndex + 2], 10);
  const pvIndex = tokens.indexOf('pv');

  return {
    depth: Number.parseInt(valueAfter('depth') ?? '0', 10),
    multipv: Number.parseInt(valueAfter('multipv') ?? '1', 10),
    score: {
      cp: scoreType === 'cp' ? scoreValue : null,
      mate: scoreType === 'mate' ? scoreValue : null,
    },
    pv: tokens.slice(pvIndex + 1),
  };
}

/** "bestmove e2e4 ponder e7e5" → "e2e4" ("(none)" → null). */
export function parseBestMove(line) {
  if (!line.startsWith('bestmove')) return null;
  const move = line.split(/\s+/)[1];
  return move && move !== '(none)' ? move : null;
}
