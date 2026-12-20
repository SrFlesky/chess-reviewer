import { useEffect } from 'react';
import { getEngine } from '../../engine/engineService.js';
import { useReviewStore } from '../../game-review/store/reviewStore.js';
import { analyzeGame } from '../domain/analyzeGame.js';

/** Runs the engine whenever a new game is loaded and streams results to the store. */
export function useGameAnalysis() {
  const game = useReviewStore((s) => s.game);
  const depth = useReviewStore((s) => s.depth);

  useEffect(() => {
    if (!game) return undefined;
    const controller = new AbortController();
    const { updateAnalysis, failAnalysis } = useReviewStore.getState();

    (async () => {
      let engine;
      try {
        engine = await getEngine();
      } catch {
        failAnalysis('ENGINE');
        return;
      }
      try {
        await analyzeGame(game, engine, {
          depth,
          signal: controller.signal,
          onUpdate: (snapshot) => !controller.signal.aborted && updateAnalysis(snapshot),
        });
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
