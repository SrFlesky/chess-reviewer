/**
 * Extract the 8-char game ID from any Lichess game URL:
 *  - https://lichess.org/AbCd1234
 *  - https://lichess.org/AbCd1234/black
 *  - https://lichess.org/AbCd1234WxYz  (12-char player URL → first 8 chars)
 * @returns {string | null}
 */
export function parseLichessGameId(input) {
  let url;
  try {
    url = new URL(input.trim());
  } catch {
    return null;
  }
  if (!/^(www\.)?lichess\.org$/i.test(url.hostname)) return null;

  const [first] = url.pathname.split('/').filter(Boolean);
  if (!first || !/^[a-zA-Z0-9]{8}([a-zA-Z0-9]{4})?$/.test(first)) return null;
  return first.slice(0, 8);
}
