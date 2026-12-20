import { Classification } from '../../analysis/domain/classification.js';

/** Visual identity of each classification (color + symbol). */
export const CLASSIFICATION_STYLES = Object.freeze({
  [Classification.BRILLIANT]: { color: '#1baaa6', symbol: '!!' },
  [Classification.GREAT]: { color: '#5c8bb0', symbol: '!' },
  [Classification.BEST]: { color: '#81b64c', symbol: '★' },
  [Classification.EXCELLENT]: { color: '#96bc4b', symbol: '✓' },
  [Classification.GOOD]: { color: '#77915f', symbol: '✓' },
  [Classification.INACCURACY]: { color: '#f0c15c', symbol: '?!' },
  [Classification.MISTAKE]: { color: '#e6912c', symbol: '?' },
  [Classification.MISS]: { color: '#ee6b55', symbol: '✕' },
  [Classification.BLUNDER]: { color: '#ca3431', symbol: '??' },
});

export const BEST_ARROW_COLOR = 'rgba(129, 182, 76, 0.85)';
