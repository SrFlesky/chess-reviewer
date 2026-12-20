import { createRequire } from 'node:module';
import { describe, expect, it } from 'vitest';
import { analyzeGame } from '../src/features/analysis/domain/analyzeGame.js';
import { Classification } from '../src/features/analysis/domain/classification.js';
import { UciEngine } from '../src/features/engine/stockfishEngine.js';

/** Node transport around the same Stockfish WASM build the browser uses. */
async function createNodeEngine() {
  const require = createRequire(import.meta.url);
  const initStockfish = require('stockfish');
  const raw = await initStockfish('lite-single');
  let listener = () => {};
  raw.listener = (line) => listener(line);
  return new UciEngine({
    send: (command) => raw.sendCommand(command),
    onLine: (fn) => {
      listener = fn;
    },
    terminate: () => raw.terminate?.(),
  }).init({ multiPv: 3 });
}

describe('analyzeGame with real Stockfish', () => {
  it('finds the scholar mate blunder', { timeout: 60_000 }, async () => {
    const engine = await createNodeEngine();
    const result = await analyzeGame({ pgn: '1. e4 e5 2. Qh5 Nc6 3. Bc4 Nf6 4. Qxf7# 1-0' }, engine, { depth: 10 });

    const nf6 = result.moves[5];
    expect(nf6.classification).toBe(Classification.BLUNDER);
    expect(nf6.explanation.map((e) => e.key)).toContain('explain.allowsMate');
    expect(result.moves[6].isBest).toBe(true);
    expect(result.positions[0].lines).toHaveLength(3);
    expect(result.summary.w.estimatedElo.value).toBeGreaterThan(result.summary.b.estimatedElo.value);
  });
});
