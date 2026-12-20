/** Error carrying a stable code that maps to `errors.<code>` in the locales. */
export class ApiError extends Error {
  constructor(code, message = code) {
    super(message);
    this.code = code;
  }
}

const API_BASE = import.meta.env.VITE_API_URL ?? '/api';

export async function postJson(path, body) {
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch {
    throw new ApiError('NETWORK');
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new ApiError(data?.error?.code ?? 'INTERNAL', data?.error?.message);
  return data;
}
