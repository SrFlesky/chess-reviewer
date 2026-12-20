/** Client-side hint of what the user pasted (the server does the real parsing). */
export function detectInputType(input) {
  const value = input.trim();
  if (!value) return null;
  if (/^https?:\/\/(www\.)?chess\.com\//i.test(value)) return 'chesscom';
  if (/^https?:\/\/(www\.)?lichess\.org\//i.test(value)) return 'lichess';
  if (/^https?:\/\//i.test(value)) return 'unknown';
  if (/\d+\.\s*\S+/.test(value) || value.startsWith('[')) return 'pgn';
  return 'unknown';
}
