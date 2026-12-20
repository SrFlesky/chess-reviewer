import { createBrowserEngine } from './stockfishEngine.js';

/** One engine per tab, created lazily and reused across games. */
let enginePromise = null;

export function getEngine() {
  enginePromise ??= createBrowserEngine({ multiPv: 3 }).catch((error) => {
    enginePromise = null;
    throw error;
  });
  return enginePromise;
}
