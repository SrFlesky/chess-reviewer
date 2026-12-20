import { useShallow } from 'zustand/react/shallow';
import { useMemo } from 'react';
import { Chessboard } from 'react-chessboard';
import { BEST_ARROW_COLOR, CLASSIFICATION_STYLES } from '../config/classificationStyles.js';
import { useSwipe } from '../hooks/useSwipe.js';
import { selectCurrent, useReviewStore } from '../store/reviewStore.js';
import { ClassificationBadge } from './ClassificationBadge.jsx';
import { EvalBar } from './EvalBar.jsx';
import './BoardView.css';

const hexToRgba = (hex, alpha) => {
  const n = Number.parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
};

export function BoardView() {
  const current = useReviewStore(useShallow(selectCurrent));
  const orientation = useReviewStore((s) => s.orientation);
  const showBestMove = useReviewStore((s) => s.showBestMove);
  const stepPly = useReviewStore((s) => s.stepPly);
  const swipe = useSwipe({ onSwipeLeft: () => stepPly(1), onSwipeRight: () => stepPly(-1) });

  const { position, move } = current;
  const classification = move?.classification;
  const color = classification ? CLASSIFICATION_STYLES[classification].color : '#f6f669';

  const squareStyles = useMemo(() => {
    if (!move) return {};
    const highlight = { backgroundColor: hexToRgba(color, 0.5) };
    return { [move.from]: highlight, [move.to]: highlight };
  }, [move, color]);

  const arrows = useMemo(() => {
    if (!showBestMove || !move?.bestMove || move.isBest) return [];
    const { uci } = move.bestMove;
    return [{ startSquare: uci.slice(0, 2), endSquare: uci.slice(2, 4), color: BEST_ARROW_COLOR }];
  }, [move, showBestMove]);

  const squareRenderer = ({ square, children }) => (
    <div className="board-view__square">
      {children}
      {classification && square === move.to && (
        <span className="board-view__badge">
          <ClassificationBadge classification={classification} size="board" />
        </span>
      )}
    </div>
  );

  return (
    <div className="board-view">
      <EvalBar score={current.isPositionAnalyzed ? position.score : null} orientation={orientation} />
      <div className="board-view__board" {...swipe}>
        <Chessboard
          options={{
            id: 'review-board',
            position: position.fen,
            boardOrientation: orientation,
            allowDragging: false,
            allowDrawingArrows: false,
            arrows,
            squareStyles,
            squareRenderer,
            animationDurationInMs: 180,
            darkSquareStyle: { backgroundColor: '#739552' },
            lightSquareStyle: { backgroundColor: '#ebecd0' },
          }}
        />
      </div>
    </div>
  );
}
