import { useEffect } from 'react';
import { getEngine } from '../../engine/engineService.js';
import { useReviewStore } from '../../game-review/store/reviewStore.js';
import { analyzeGame } from '../domain/analyzeGame.js';

/** Runs the engine whenever a new game is loaded; aborts if the game changes. */
export function useGameAnalysis() {
  const game = useReviewStore((s) => s.game);
  const depth = useReviewStore((s) => s.depth);

  useEffect(() => {
    if (!game) return undefined;
    const controller = new AbortController();
    const { setProgress, finishAnalysis, failAnalysis } = useReviewStore.getState();

    (async () => {
      let engine;
      try {
        engine = await getEngine();
      } catch {
        failAnalysis('ENGINE');
        return;
      }
      try {
        const analysis = await analyzeGame(game, engine, {
          depth,
          signal: controller.signal,
          onProgress: (done, total) => !controller.signal.aborted && setProgress(done, total),
        });
        if (!controller.signal.aborted) finishAnalysis(analysis);
      } catch (error) {
        if (error.name !== 'AbortError') failAnalysis('INTERNAL');
      }
    })();

    return () => {
      controller.abort();
      getEngine()
        .then((engine) => engine.stop())
        .catch(() => {});
    };
  }, [game, depth]);
}
