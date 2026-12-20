import { useEffect, useState } from 'react';
import { useReviewStore } from '../store/reviewStore.js';

const AUTOPLAY_MS = 1200;

/** Keyboard (← → Home End) and autoplay navigation. */
export function useMoveNavigation() {
  const stepPly = useReviewStore((s) => s.stepPly);
  const goToPly = useReviewStore((s) => s.goToPly);
  const currentPly = useReviewStore((s) => s.currentPly);
  const lastPly = useReviewStore((s) => s.timeline?.moves.length ?? 0);
  const [playRequested, setIsPlaying] = useState(false);
  // Derived: autoplay stops by itself at the last move (no setState inside the effect).
  const isPlaying = playRequested && currentPly < lastPly;

  useEffect(() => {
    const onKeyDown = (event) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(event.target.tagName)) return;
      const actions = {
        ArrowRight: () => stepPly(1),
        ArrowLeft: () => stepPly(-1),
        Home: () => goToPly(0),
        End: () => goToPly(lastPly),
      };
      if (actions[event.key]) {
        event.preventDefault();
        setIsPlaying(false);
        actions[event.key]();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [stepPly, goToPly, lastPly]);

  useEffect(() => {
    if (!isPlaying) return undefined;
    const timer = setTimeout(() => stepPly(1), AUTOPLAY_MS);
    return () => clearTimeout(timer);
  }, [isPlaying, currentPly, stepPly]);

  return {
    isPlaying,
    togglePlay: () => setIsPlaying(!isPlaying),
    first: () => {
      setIsPlaying(false);
      goToPly(0);
    },
    prev: () => {
      setIsPlaying(false);
      stepPly(-1);
    },
    next: () => {
      setIsPlaying(false);
      stepPly(1);
    },
    last: () => {
      setIsPlaying(false);
      goToPly(lastPly);
    },
    canGoBack: currentPly > 0,
    canGoForward: currentPly < lastPly,
  };
}
