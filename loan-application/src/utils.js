// utils.js — small helpers shared across modules.

/**
 * Debounce: wait until calls stop for `delay` ms, then run fn once.
 * Used so typing "Wynoami" saves once, not seven times.
 */
export function debounce(fn, delay = 300) {
  let timerId;
  const debounced = (...args) => {
    clearTimeout(timerId);
    timerId = setTimeout(() => fn(...args), delay);
  };
  // Run any pending call right now (used before navigating/unloading).
  debounced.flush = (...args) => {
    clearTimeout(timerId);
    fn(...args);
  };
  return debounced;
}

/** Format a number string as US currency for the review page. */
export function formatCurrency(value) {
  const number = Number(String(value).replace(/[$,\s]/g, ''));
  return Number.isFinite(number)
    ? number.toLocaleString('en-US', { style: 'currency', currency: 'USD' })
    : value;
}

/** Escape text before inserting it into HTML (prevents XSS on the review page). */
export function escapeHtml(text = '') {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}