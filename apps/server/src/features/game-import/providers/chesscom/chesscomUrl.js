/**
 * Parse every Chess.com game URL shape we know about:
 *  - https://www.chess.com/game/live/123456
 *  - https://www.chess.com/game/daily/123456
 *  - https://www.chess.com/game/123456            (newer share links → live)
 *  - https://www.chess.com/live/game/123456       (legacy)
 *  - https://www.chess.com/analysis/game/live/123456
 * @returns {{ id: string, type: 'live' | 'daily' } | null}
 */
export function parseChesscomGameUrl(input) {
  let url;
  try {
    url = new URL(input.trim());
  } catch {
    return null;
  }
  if (!/^(www\.)?chess\.com$/i.test(url.hostname)) return null;

  const segments = url.pathname.split('/').filter(Boolean);
  const id = segments.find((segment) => /^\d{3,}$/.test(segment));
  if (!id) return null;

  const type = segments.includes('daily') ? 'daily' : 'live';
  return { id, type };
}
