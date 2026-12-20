import { useTranslation } from 'react-i18next';
import { formatScore } from '../../analysis/domain/score.js';
import { useReviewStore } from '../store/reviewStore.js';
import './AlternativesList.css';

/**
 * Engine's top lines (MultiPV) for a position. The open/closed state is kept in
 * the store so it doesn't change (and resize the panel) when moving between plies.
 * @param {{ lines: object[], playedUci?: string | null }} props
 */
export function AlternativesList({ lines, playedUci = null }) {
  const { t } = useTranslation();
  const open = useReviewStore((s) => s.showAlternatives);
  const setOpen = useReviewStore((s) => s.setShowAlternatives);
  if (!lines?.length) return null;

  return (
    <details className="alternatives" open={open} onToggle={(event) => setOpen(event.currentTarget.open)}>
      <summary>{t('review.alternatives')}</summary>
      <ol className="alternatives__list">
        {lines.map((line) => {
          const isPlayed = line.uci === playedUci;
          return (
            <li key={line.uci} className={isPlayed ? 'alternatives__item--played' : undefined}>
              <span className="alternatives__score">{formatScore(line.score)}</span>
              <span className="alternatives__move">{line.san}</span>
              {isPlayed && <span className="alternatives__tag">{t('review.played')}</span>}
              <span className="alternatives__line">{line.line.slice(1).join(' ')}</span>
            </li>
          );
        })}
      </ol>
    </details>
  );
}
