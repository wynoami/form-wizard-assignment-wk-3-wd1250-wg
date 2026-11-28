// storage.js — everything that touches localStorage lives here.

export const STORAGE_KEY = 'homelender:loan-application';

// In-memory fallback used if localStorage is blocked or full.
let memoryFallback = null;

/**
 * Check whether localStorage can actually be used.
 * (It can throw in private browsing modes or when disabled by the user.)
 */
export function isStorageAvailable() {
  try {
    const testKey = '__storage_test__';
    localStorage.setItem(testKey, testKey);
    localStorage.removeItem(testKey);
    return true;
  } catch {
    return false;
  }
}

/** True if an error means "storage is full". Browsers name this differently. */
function isQuotaError(error) {
  return (
    error instanceof DOMException &&
    (error.name === 'QuotaExceededError' ||
      error.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
      error.code === 22 ||
      error.code === 1014)
  );
}

/**
 * Save the wizard state ({ step, data }).
 * Returns { ok: true } or { ok: false, reason } so the UI can warn the user.
 */
export function saveState(state) {
  memoryFallback = state;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return { ok: true };
  } catch (error) {
    if (isQuotaError(error)) {
      return { ok: false, reason: 'quota' };
    }
    return { ok: false, reason: 'unavailable' };
  }
}

/** Load saved state, or null if nothing (or nothing valid) is saved. */
export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : memoryFallback;
  } catch {
    // Corrupt JSON or blocked storage — start fresh rather than crash.
    return memoryFallback;
  }
}

/** Remove saved state (used after a successful submission). */
export function clearState() {
  memoryFallback = null;
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Nothing to clear if storage is unavailable.
  }
}

/**
 * Cross-tab sync: the 'storage' event fires in OTHER tabs when this key changes.
 * Calls onChange(newState) — newState is null when the data was cleared.
 */
export function onExternalChange(onChange) {
  window.addEventListener('storage', (event) => {
    if (event.key !== STORAGE_KEY) return;
    try {
      onChange(event.newValue ? JSON.parse(event.newValue) : null);
    } catch {
      // Ignore malformed data written by another tab.
    }
  });
}