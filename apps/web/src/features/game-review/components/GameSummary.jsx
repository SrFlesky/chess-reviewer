import { useTranslation } from 'react-i18next';
import { CLASSIFICATION_ORDER } from '../../analysis/domain/classification.js';
import { useReviewStore } from '../store/reviewStore.js';
import { ClassificationBadge } from './ClassificationBadge.jsx';
import './GameSummary.css';

const formatNumber = (value, digits = 1) => (value === null || value === undefined ? '—' : value.toFixed(digits));

export function GameSummary() {
  const { t } = useTranslation();
  const game = useReviewStore((s) => s.game);
  const summary = useReviewStore((s) => s.analysis?.summary);
  const goToPly = useReviewStore((s) => s.goToPly);
  const moves = useReviewStore((s) => s.analysis?.moves);
  if (!summary) return null;

  const jumpToFirst = (color, classification) => {
    const found = moves.find((m) => m.color === color && m.classification === classification);
    if (found) goToPly(found.ply);
  };

  const players = [
    { color: 'w', info: game.white, stats: summary.w },
    { color: 'b', info: game.black, stats: summary.b },
  ];

  return (
    <section className="game-summary">
      <div className="game-summary__grid">
        <span />
        {players.map(({ color, info }) => (
          <span key={color} className="game-summary__player">
            {info.name}
          </span>
        ))}

        <span className="game-summary__label">{t('summary.accuracy')}</span>
        {players.map(({ color, stats }) => (
          <span key={color} className={`game-summary__accuracy game-summary__accuracy--${color}`}>
            {formatNumber(stats.accuracy)}
          </span>
        ))}

        <span className="game-summary__label">{t('summary.estimatedElo')}</span>
        {players.map(({ color, stats }) => (
          <span key={color} className="game-summary__elo">
            {stats.estimatedElo?.value ?? '—'}
            {stats.estimatedElo && <small>{t(`summary.confidence.${stats.estimatedElo.confidence}`)}</small>}
          </span>
        ))}

        <span className="game-summary__label">{t('summary.rating')}</span>
        {players.map(({ color, info }) => (
          <span key={color}>{info.rating ?? '—'}</span>
        ))}

        <span className="game-summary__label">{t('summary.acpl')}</span>
        {players.map(({ color, stats }) => (
          <span key={color}>{formatNumber(stats.acpl, 0)}</span>
        ))}

        {CLASSIFICATION_ORDER.map((classification) => (
          <div className="game-summary__row" key={classification}>
            <span className="game-summary__label game-summary__label--class">
              <ClassificationBadge classification={classification} size="sm" />
              {t(`classification.${classification}`)}
            </span>
            {players.map(({ color, stats }) => (
              <button
                type="button"
                key={color}
                className="game-summary__count"
                disabled={stats.counts[classification] === 0}
                onClick={() => jumpToFirst(color, classification)}
              >
                {stats.counts[classification]}
              </button>
            ))}
          </div>
        ))}
      </div>
      <p className="game-summary__disclaimer">{t('summary.eloDisclaimer')}</p>
    </section>
  );
}
