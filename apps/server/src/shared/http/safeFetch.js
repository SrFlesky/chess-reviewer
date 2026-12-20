import { AppError, ErrorCodes } from '../errors/AppError.js';

/**
 * Hosts the server is allowed to call. Requests are only ever built from
 * IDs we parsed ourselves, and this allowlist is a second line of defense
 * against SSRF (Server-Side Request Forgery).
 */
const ALLOWED_HOSTS = new Set(['www.chess.com', 'api.chess.com', 'lichess.org']);

/**
 * Fetch wrapper with host allowlist, timeout and consistent error mapping.
 * @param {string} url
 * @param {{ userAgent: string, timeoutMs: number, accept?: string, fetchImpl?: typeof fetch }} options
 * @returns {Promise<Response>}
 */
export async function safeFetch(url, { userAgent, timeoutMs, accept = 'application/json', fetchImpl = fetch }) {
  const { protocol, hostname } = new URL(url);
  if (protocol !== 'https:' || !ALLOWED_HOSTS.has(hostname)) {
    throw new AppError(ErrorCodes.UNSUPPORTED_SOURCE, 400, `Host not allowed: ${hostname}`);
  }

  let response;
  try {
    response = await fetchImpl(url, {
      headers: { 'User-Agent': userAgent, Accept: accept },
      redirect: 'error',
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (error) {
    throw new AppError(ErrorCodes.UPSTREAM_ERROR, 502, `Upstream request failed: ${error.message}`);
  }

  if (response.status === 404 || response.status === 410) {
    throw new AppError(ErrorCodes.GAME_NOT_FOUND, 404, `Upstream returned ${response.status}`);
  }
  if (response.status === 429) {
    throw new AppError(ErrorCodes.UPSTREAM_RATE_LIMITED, 503, 'Upstream rate limit reached');
  }
  if (!response.ok) {
    throw new AppError(ErrorCodes.UPSTREAM_ERROR, 502, `Upstream returned ${response.status}`);
  }
  return response;
}

/** Bind config once so providers only pass the URL. */
export function createHttpClient({ userAgent, timeoutMs, fetchImpl }) {
  return {
    getJson: async (url) => (await safeFetch(url, { userAgent, timeoutMs, fetchImpl })).json(),
    getText: async (url, accept = 'text/plain') =>
      (await safeFetch(url, { userAgent, timeoutMs, accept, fetchImpl })).text(),
  };
}
