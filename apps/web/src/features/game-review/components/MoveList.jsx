import { useEffect, useRef } from 'react';
import { useReviewStore } from '../store/reviewStore.js';
import { ClassificationBadge } from './ClassificationBadge.jsx';
import './MoveList.css';

/** Groups plies into rows "1. e4 e5". Handles games that start with black to move. */
function toRows(moves) {
  const rows = [];
  moves.forEach((move, index) => {
    const ply = index + 1;
    let row = rows.at(-1);
    if (!row || row.number !== move.moveNumber) {
      row = { number: move.moveNumber, white: null, black: null };
      rows.push(row);
    }
    row[move.color === 'w' ? 'white' : 'black'] = { ...move, ply };
  });
  return rows;
}

function MoveCell({ move, isActive, onSelect }) {
  if (!move) return <span className="move-list__cell move-list__cell--empty" />;
  return (
    <button
      type="button"
      className={`move-list__cell ${isActive ? 'move-list__cell--active' : ''}`}
      onClick={() => onSelect(move.ply)}
      data-ply={move.ply}
    >
      {move.classification && <ClassificationBadge classification={move.classification} size="sm" />}
      <span>{move.san}</span>
    </button>
  );
}

export function MoveList() {
  const timeline = useReviewStore((s) => s.timeline);
  const analysis = useReviewStore((s) => s.analysis);
  const currentPly = useReviewStore((s) => s.currentPly);
  const goToPly = useReviewStore((s) => s.goToPly);
  const containerRef = useRef(null);

  useEffect(() => {
    const active = containerRef.current?.querySelector(`[data-ply="${currentPly}"]`);
    active?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [currentPly]);

  const rows = toRows(analysis?.moves ?? timeline.moves);

  return (
    <div className="move-list" ref={containerRef}>
      {rows.map((row) => (
        <div className="move-list__row" key={row.number}>
          <span className="move-list__number">{row.number}.</span>
          <MoveCell move={row.white} isActive={row.white?.ply === currentPly} onSelect={goToPly} />
          <MoveCell move={row.black} isActive={row.black?.ply === currentPly} onSelect={goToPly} />
        </div>
      ))}
    </div>
  );
}
