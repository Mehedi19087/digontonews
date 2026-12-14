function readPersisted(storageKey, persistTtlMs) {
  if (!storageKey || typeof window === 'undefined') return undefined;
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return undefined;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || !('data' in parsed)) return undefined;
    if (typeof parsed.savedAt === 'number' && Date.now() - parsed.savedAt > persistTtlMs) {
      return undefined;
    }
    return parsed.data;
  } catch {
    return undefined;
  }
}

function writePersisted(storageKey, value, serialize) {
  if (!storageKey || typeof window === 'undefined') return;
  try {
    const data = typeof serialize === 'function' ? serialize(value) : value;
    window.localStorage.setItem(storageKey, JSON.stringify({ savedAt: Date.now(), data }));
  } catch {
    // Ignore storage quota or private-mode errors.
  }
}

export function cacheNewsRequest(
  load,
  { storageKey = '', ttlMs = 30_000, persistTtlMs = 15 * 60_000, serialize } = {}
) {
  let value = readPersisted(storageKey, persistTtlMs);
  let expiresAt = 0;
  let pending;

  return {
    read: () => value,
    seed(nextValue) {
      if (value === undefined) value = nextValue;
    },
    load({ force = false } = {}) {
      if (!force && Date.now() < expiresAt) return Promise.resolve(value);
      pending ??= Promise.resolve()
        .then(load)
        .then((result) => {
          value = result;
          expiresAt = Date.now() + ttlMs;
          writePersisted(storageKey, result, serialize);
          return result;
        })
        .finally(() => {
          pending = undefined;
        });
      return pending;
    },
  };
}
