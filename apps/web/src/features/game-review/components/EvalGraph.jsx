import { useMemo } from 'react';
import { Classification } from '../../analysis/domain/classification.js';
import { scoreToWinPercent } from '../../analysis/domain/score.js';
import { CLASSIFICATION_STYLES } from '../config/classificationStyles.js';
import { useReviewStore } from '../store/reviewStore.js';
import './EvalGraph.css';

const WIDTH = 600;
const HEIGHT = 110;
const MARKED = new Set([
  Classification.BRILLIANT,
  Classification.GREAT,
  Classification.MISS,
  Classification.MISTAKE,
  Classification.BLUNDER,
]);

/** White-advantage area chart. Click anywhere to jump to that ply. */
export function EvalGraph() {
  const analysis = useReviewStore((s) => s.analysis);
  const totalPlies = useReviewStore((s) => s.timeline?.moves.length ?? 0);
  const currentPly = useReviewStore((s) => s.currentPly);
  const goToPly = useReviewStore((s) => s.goToPly);

  const { areaPath, points, step } = useMemo(() => {
    if (!analysis) return { areaPath: '', points: [], step: 0 };
    const stepX = WIDTH / Math.max(1, totalPlies);
    const pts = analysis.positions.map((position, ply) => ({
      x: ply * stepX,
      y: HEIGHT - (scoreToWinPercent(position.score) / 100) * HEIGHT,
      ply,
    }));
    const line = pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' L');
    const lastX = pts.at(-1).x.toFixed(1);
    return { areaPath: `M0,${HEIGHT} L${line} L${lastX},${HEIGHT} Z`, points: pts, step: stepX };
  }, [analysis, totalPlies]);

  if (!analysis) return null;

  const handleClick = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * WIDTH;
    goToPly(Math.round(x / step));
  };

  return (
    <svg
      className="eval-graph"
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      preserveAspectRatio="none"
      onClick={handleClick}
      role="img"
      aria-label="Evaluation graph"
    >
      <rect width={WIDTH} height={HEIGHT} className="eval-graph__bg" />
      <path d={areaPath} className="eval-graph__area" />
      {points.length > 0 && points.at(-1).x < WIDTH && (
        <rect x={points.at(-1).x} width={WIDTH - points.at(-1).x} height={HEIGHT} className="eval-graph__pending" />
      )}
      <line x1="0" x2={WIDTH} y1={HEIGHT / 2} y2={HEIGHT / 2} className="eval-graph__mid" />
      <line
        x1={currentPly * step}
        x2={currentPly * step}
        y1="0"
        y2={HEIGHT}
        className="eval-graph__cursor"
        vectorEffect="non-scaling-stroke"
      />
      {analysis.moves.map((move) =>
        MARKED.has(move.classification) && points[move.ply] ? (
          <circle
            key={move.ply}
            cx={points[move.ply].x}
            cy={points[move.ply].y}
            r="4"
            fill={CLASSIFICATION_STYLES[move.classification].color}
            vectorEffect="non-scaling-stroke"
          />
        ) : null,
      )}
    </svg>
  );
}
