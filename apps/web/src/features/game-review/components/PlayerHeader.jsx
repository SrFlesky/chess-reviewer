import './PlayerHeader.css';

/** Name + rating strip shown above/below the board. */
export function PlayerHeader({ player, color, accuracy }) {
  return (
    <div className="player-header">
      <span className={`player-header__piece player-header__piece--${color}`} aria-hidden="true">
        {color === 'w' ? '♔' : '♚'}
      </span>
      <span className="player-header__name">{player.name}</span>
      {player.rating && <span className="player-header__rating">({player.rating})</span>}
      {accuracy !== null && accuracy !== undefined && (
        <span className="player-header__accuracy">{accuracy.toFixed(1)}%</span>
      )}
    </div>
  );
}
