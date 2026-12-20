import { parseBestMove, parseInfoLine } from './uciParser.js';

/**
 * @typedef {{ send: (command: string) => void, onLine: (listener: (line: string) => void) => void, terminate: () => void }} EngineTransport
 * @typedef {{ multipv: number, score: { cp: number | null, mate: number | null }, pv: string[] }} EngineLine
 * @typedef {{ depth: number, bestMove: string | null, lines: EngineLine[] }} EngineResult
 */

/**
 * UCI engine client on top of any transport (Web Worker in the browser,
 * child process in Node tests). Commands are serialized: one search at a time.
 * Scores are returned exactly as the engine reports them (side-to-move perspective).
 */
export class UciEngine {
  /** @param {EngineTransport} transport */
  constructor(transport) {
    this.transport = transport;
    this.waiters = [];
    this.queue = Promise.resolve();
    transport.onLine((line) => this.#dispatch(line));
  }

  #dispatch(line) {
    this.waiters = this.waiters.filter((waiter) => !waiter(line));
  }

  /** Resolve when `predicate(line)` returns true; collect lines via `onLine` meanwhile. */
  #waitFor(predicate, onLine = () => {}) {
    return new Promise((resolve) => {
      this.waiters.push((line) => {
        onLine(line);
        if (!predicate(line)) return false;
        resolve(line);
        return true;
      });
    });
  }

  async init({ multiPv = 3, hashMb = 32 } = {}) {
    const ready = this.#waitFor((line) => line === 'uciok');
    this.transport.send('uci');
    await ready;
    this.transport.send(`setoption name Hash value ${hashMb}`);
    this.transport.send(`setoption name MultiPV value ${multiPv}`);
    await this.#isReady();
    return this;
  }

  async #isReady() {
    const ready = this.#waitFor((line) => line === 'readyok');
    this.transport.send('isready');
    await ready;
  }

  /**
   * Analyze one position.
   * @param {string} fen
   * @param {{ depth?: number, movetimeMs?: number }} options
   * @returns {Promise<EngineResult>}
   */
  analyze(fen, { depth = 14, movetimeMs = 4000 } = {}) {
    const run = async () => {
      const lines = new Map();
      let reachedDepth = 0;
      const done = this.#waitFor(
        (line) => line.startsWith('bestmove'),
        (line) => {
          const info = parseInfoLine(line);
          if (!info) return;
          lines.set(info.multipv, {
            multipv: info.multipv,
            score: info.score,
            pv: info.pv,
          });
          reachedDepth = Math.max(reachedDepth, info.depth);
        },
      );
      this.transport.send(`position fen ${fen}`);
      this.transport.send(`go depth ${depth} movetime ${movetimeMs}`);
      const bestLine = await done;
      return {
        depth: reachedDepth,
        bestMove: parseBestMove(bestLine),
        lines: [...lines.values()].sort((a, b) => a.multipv - b.multipv),
      };
    };
    const result = this.queue.then(run);
    this.queue = result.catch(() => {});
    return result;
  }

  /** Clear engine state (hash) before analyzing a different game. */
  async newGame() {
    this.transport.send('ucinewgame');
    await this.#isReady();
  }

  stop() {
    this.transport.send('stop');
  }

  terminate() {
    this.transport.terminate();
  }
}

/** Browser transport: Stockfish WASM running inside a dedicated Web Worker. */
export function createWorkerTransport(scriptUrl) {
  const worker = new Worker(scriptUrl);
  return {
    send: (command) => worker.postMessage(command),
    onLine: (listener) => {
      worker.onmessage = (event) => String(event.data).split('\n').forEach(listener);
    },
    terminate: () => worker.terminate(),
  };
}

export const STOCKFISH_URL = `${import.meta.env?.BASE_URL ?? '/'}engine/stockfish-18-lite-single.js`;

export async function createBrowserEngine(options) {
  return new UciEngine(createWorkerTransport(STOCKFISH_URL)).init(options);
}
