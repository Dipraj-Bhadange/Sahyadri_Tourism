/* ==========================================================================
   Safe localStorage JSON helpers
   What it does: wraps localStorage read/write/remove in try/catch so private
     browsing or full storage quotas never crash the app.
   How to use: readStorage(key, fallback), writeStorage(key, value), removeStorage(key).
   How to change: add new storage keys in src/hooks/useTripState.js (KEYS).
   ========================================================================== */

export function readStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function writeStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* ignore quota / privacy mode errors */
  }
}

export function removeStorage(key) {
  try {
    window.localStorage.removeItem(key);
  } catch {
    /* ignore */
  }
}
