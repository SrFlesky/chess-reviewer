import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useGameAnalysis } from '../../analysis/hooks/useGameAnalysis.js';
import { useReviewStore } from '../store/reviewStore.js';
import { ProgressBar } from '../../../shared/ui/ProgressBar.jsx';
import { BoardView } from './BoardView.jsx';
import { CoachPanel } from './CoachPanel.jsx';
import { EvalGraph } from './EvalGraph.jsx';
import { GameSummary } from './GameSummary.jsx';
import { MoveList } from './MoveList.jsx';
import { NavigationControls } from './NavigationControls.jsx';
import { PlayerHeader } from './PlayerHeader.jsx';
import './ReviewPage.css';

const TABS = ['review', 'summary'];

export function ReviewPage() {
  const { t } = useTranslation();
  useGameAnalysis();

  const game = useReviewStore((s) => s.game);
  const status = useReviewStore((s) => s.status);
  const progress = useReviewStore((s) => s.progress);
  const error = useReviewStore((s) => s.error);
  const summary = useReviewStore((s) => s.analysis?.summary);
  const orientation = useReviewStore((s) => s.orientation);
  const showBestMove = useReviewStore((s) => s.showBestMove);
  const flipBoard = useReviewStore((s) => s.flipBoard);
  const toggleBestMove = useReviewStore((s) => s.toggleBestMove);
  const [tab, setTab] = useState('review');

  const bottomColor = orientation === 'white' ? 'w' : 'b';
  const topColor = bottomColor === 'w' ? 'b' : 'w';
  const playerOf = (color) => (color === 'w' ? game.white : game.black);

  return (
    <div className="review-page">
      <div className="review-page__board-column">
        <PlayerHeader player={playerOf(topColor)} color={topColor} accuracy={summary?.[topColor].accuracy} />
        <BoardView />
        <PlayerHeader player={playerOf(bottomColor)} color={bottomColor} accuracy={summary?.[bottomColor].accuracy} />
      </div>

      <aside className="review-page__panel">
        {status === 'analyzing' && (
          <ProgressBar value={progress.done} max={progress.total} label={t('review.analyzing', progress)} />
        )}
        {status === 'error' && <p className="review-page__error">{t(`errors.${error}`)}</p>}

        <div className="review-page__tabs" role="tablist">
          {TABS.map((name) => (
            <button
              key={name}
              type="button"
              role="tab"
              aria-selected={tab === name}
              className={`review-page__tab ${tab === name ? 'review-page__tab--active' : ''}`}
              onClick={() => setTab(name)}
              disabled={name === 'summary' && !summary}
            >
              {t(`review.tabs.${name}`)}
            </button>
          ))}
        </div>

        {tab === 'review' ? (
          <>
            <CoachPanel />
            <div className="review-page__toolbar">
              <label className="review-page__toggle">
                <input type="checkbox" checked={showBestMove} onChange={toggleBestMove} />
                {t('review.showBest')}
              </label>
              <button type="button" className="review-page__flip" onClick={flipBoard}>
                ⇅ {t('review.flip')}
              </button>
            </div>
            <MoveList />
            <EvalGraph />
          </>
        ) : (
          <GameSummary />
        )}

        <div className="review-page__nav">
          <NavigationControls />
        </div>
      </aside>
    </div>
  );
}
