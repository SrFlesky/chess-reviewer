import { useShallow } from 'zustand/react/shallow';
import { useTranslation } from 'react-i18next';
import { formatScore } from '../../analysis/domain/score.js';
import { selectCurrent, useReviewStore } from '../store/reviewStore.js';
import { AlternativesList } from './AlternativesList.jsx';
import { ClassificationBadge } from './ClassificationBadge.jsx';
import './CoachPanel.css';

/** Translate `{ key, params }` items; params like `{ tKey }` are translated too. */
function useExplanationText() {
  const { t } = useTranslation();
  return (item) => {
    const params = Object.fromEntries(
      Object.entries(item.params).map(([name, value]) => [name, value?.tKey ? t(value.tKey) : value]),
    );
    return t(item.key, params);
  };
}

function scoreLabel(score) {
  if (!score) return '';
  if (score.checkmate) return score.cp > 0 ? '1-0' : '0-1';
  return formatScore(score);
}

export function CoachPanel() {
  const { t } = useTranslation();
  const translate = useExplanationText();
  const current = useReviewStore(useShallow(selectCurrent));
  const status = useReviewStore((s) => s.status);
  const progress = useReviewStore((s) => s.progress);
  const { move, position, isAnalyzed, ply } = current;

  let body;
  let alternatives = null;
  if (!move) {
    body = <p className="coach-panel__headline">{t('review.start')}</p>;
    if (current.isPositionAnalyzed) alternatives = <AlternativesList lines={position.lines} />;
  } else if (!isAnalyzed) {
    body = (
      <p className="coach-panel__headline">
        {status === 'analyzing' ? t('review.analyzing', progress) : t('review.waiting')}
      </p>
    );
  } else {
    alternatives = <AlternativesList lines={move.alternatives} playedUci={move.uci} />;
    const [headline, ...details] = move.explanation;
    body = (
      <>
        <div className="coach-panel__headline-row">
          <ClassificationBadge classification={move.classification} size="lg" />
          <p className="coach-panel__headline">{translate(headline)}</p>
          <span className="coach-panel__score">{scoreLabel(position.score)}</span>
        </div>
        {details.length > 0 && (
          <ul className="coach-panel__details">
            {details.map((item) => (
              <li key={item.key}>{translate(item)}</li>
            ))}
          </ul>
        )}
      </>
    );
  }

  return (
    <section className="coach-panel" aria-live="polite" data-ply={ply}>
      <div className="coach-panel__avatar" aria-hidden="true">
        ♞
      </div>
      <div className="coach-panel__bubble">
        {body}
        {alternatives}
      </div>
    </section>
  );
}
