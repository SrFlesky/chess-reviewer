import { create } from 'zustand';
import { extractPositions } from '../../analysis/domain/buildReview.js';
import { ANALYSIS_DEPTHS } from '../../analysis/domain/analyzeGame.js';

/**
 * Single source of truth for the review session.
 * `timeline` is available immediately (from the PGN); `analysis` fills in later.
 */
export const useReviewStore = create((set, get) => ({
  game: null,
  timeline: null,
  analysis: null,
  status: 'idle', // idle | importing | analyzing | ready | error
  error: null,
  progress: { done: 0, total: 0 },
  currentPly: 0,
  orientation: 'white',
  depth: ANALYSIS_DEPTHS.normal,
  showBestMove: true,

  setDepth: (depth) => set({ depth }),
  startImport: () => set({ status: 'importing', error: null }),
  failImport: (code) => set({ status: 'error', error: code }),
  loadGame: (game) =>
    set({
      game,
      timeline: extractPositions(game.pgn),
      analysis: null,
      status: 'analyzing',
      error: null,
      progress: { done: 0, total: game.moveCount + 1 },
      currentPly: 0,
      orientation: 'white',
    }),
  setProgress: (done, total) => set({ progress: { done, total } }),
  finishAnalysis: (analysis) => set({ analysis, status: 'ready' }),
  failAnalysis: (code) => set({ status: 'error', error: code }),
  reset: () => set({ game: null, timeline: null, analysis: null, status: 'idle', error: null, currentPly: 0 }),

  goToPly: (ply) => {
    const max = get().timeline?.moves.length ?? 0;
    set({ currentPly: Math.max(0, Math.min(max, ply)) });
  },
  stepPly: (delta) => get().goToPly(get().currentPly + delta),
  flipBoard: () => set((s) => ({ orientation: s.orientation === 'white' ? 'black' : 'white' })),
  toggleBestMove: () => set((s) => ({ showBestMove: !s.showBestMove })),
}));

/** Derived data for the current ply. Use with `useShallow` (returns a new object). */
export function selectCurrent(state) {
  const { timeline, analysis, currentPly } = state;
  if (!timeline) return null;
  const position = analysis?.positions[currentPly] ?? timeline.positions[currentPly];
  const move = currentPly > 0 ? (analysis?.moves[currentPly - 1] ?? timeline.moves[currentPly - 1]) : null;
  return { position, move, ply: currentPly, isAnalyzed: Boolean(analysis) };
}
