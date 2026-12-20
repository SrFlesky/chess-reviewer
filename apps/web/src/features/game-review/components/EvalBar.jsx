import { formatScore, scoreToWinPercent } from '../../analysis/domain/score.js';
import './EvalBar.css';

/** Vertical bar: white's share = white's win probability. */
export function EvalBar({ score, orientation }) {
  const whitePercent = score ? scoreToWinPercent(score) : 50;
  const label = score ? (score.checkmate ? (score.cp > 0 ? '1-0' : '0-1') : formatScore(score).replace('+', '')) : '';
  const whiteLeads = whitePercent >= 50;
  const flipped = orientation === 'black';

  return (
    <div className={`eval-bar ${flipped ? 'eval-bar--flipped' : ''}`} aria-label={label} role="meter">
      <div className="eval-bar__white" style={{ height: `${whitePercent}%` }} />
      <span className={`eval-bar__label ${whiteLeads ? 'eval-bar__label--white' : 'eval-bar__label--black'}`}>
        {label}
      </span>
    </div>
  );
}
