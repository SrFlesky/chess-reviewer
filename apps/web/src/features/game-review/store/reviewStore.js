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
  showAlternatives: true,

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
  /** Receives a streamed snapshot from analyzeGame (`summary` is set only when complete). */
  updateAnalysis: (snapshot) =>
    set({
      analysis: snapshot,
      progress: { done: snapshot.done, total: snapshot.total },
      status: snapshot.summary ? 'ready' : 'analyzing',
    }),
  failAnalysis: (code) => set({ status: 'error', error: code }),
  reset: () => set({ game: null, timeline: null, analysis: null, status: 'idle', error: null, currentPly: 0 }),

  goToPly: (ply) => {
    const max = get().timeline?.moves.length ?? 0;
    set({ currentPly: Math.max(0, Math.min(max, ply)) });
  },
  stepPly: (delta) => get().goToPly(get().currentPly + delta),
  flipBoard: () => set((s) => ({ orientation: s.orientation === 'white' ? 'black' : 'white' })),
  toggleBestMove: () => set((s) => ({ showBestMove: !s.showBestMove })),
  setShowAlternatives: (showAlternatives) => set({ showAlternatives }),
}));

/**
 * Derived data for the current ply. Analysis arrives progressively, so a move
 * may still be pending while earlier ones are reviewed.
 * Use with `useShallow` (returns a new object).
 */
export function selectCurrent(state) {
  const { timeline, analysis, currentPly } = state;
  if (!timeline) return null;
  const analyzedPosition = analysis?.positions[currentPly];
  const analyzedMove = currentPly > 0 ? analysis?.moves[currentPly - 1] : undefined;
  return {
    position: analyzedPosition ?? timeline.positions[currentPly],
    move: currentPly > 0 ? (analyzedMove ?? timeline.moves[currentPly - 1]) : null,
    ply: currentPly,
    isPositionAnalyzed: Boolean(analyzedPosition),
    isAnalyzed: currentPly > 0 ? Boolean(analyzedMove) : Boolean(analyzedPosition),
  };
}

/** Moves for lists: reviewed ones first, pending ones from the PGN. */
export function selectMoves(state) {
  const reviewed = state.analysis?.moves ?? [];
  return [...reviewed, ...(state.timeline?.moves.slice(reviewed.length) ?? [])];
}
