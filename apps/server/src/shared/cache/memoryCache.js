/**
 * Tiny TTL cache. Swap for Redis behind the same interface when scaling out.
 */
export function createMemoryCache({ ttlMs, maxEntries = 500 }) {
  const store = new Map();

  const get = (key) => {
    const entry = store.get(key);
    if (!entry) return undefined;
    if (entry.expiresAt < Date.now()) {
      store.delete(key);
      return undefined;
    }
    return entry.value;
  };

  const set = (key, value) => {
    if (store.size >= maxEntries) store.delete(store.keys().next().value);
    store.set(key, { value, expiresAt: Date.now() + ttlMs });
  };

  /** Return the cached value or compute, cache and return it. */
  const wrap = async (key, compute) => {
    const cached = get(key);
    if (cached !== undefined) return cached;
    const value = await compute();
    set(key, value);
    return value;
  };

  return { get, set, wrap, clear: () => store.clear() };
}
