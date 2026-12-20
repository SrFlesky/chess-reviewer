import { useTranslation } from 'react-i18next';
import { formatScore } from '../../analysis/domain/score.js';
import './AlternativesList.css';

/** Engine's top lines in the position before the move (MultiPV). */
export function AlternativesList({ move }) {
  const { t } = useTranslation();
  if (!move.alternatives?.length) return null;

  return (
    <details className="alternatives" open={!move.isBest}>
      <summary>{t('review.alternatives')}</summary>
      <ol className="alternatives__list">
        {move.alternatives.map((alt) => (
          <li key={alt.uci} className={alt.isPlayed ? 'alternatives__item--played' : undefined}>
            <span className="alternatives__score">{formatScore(alt.score)}</span>
            <span className="alternatives__move">{alt.san}</span>
            {alt.isPlayed && <span className="alternatives__tag">{t('review.played')}</span>}
            <span className="alternatives__line">{alt.line.slice(1).join(' ')}</span>
          </li>
        ))}
      </ol>
    </details>
  );
}
