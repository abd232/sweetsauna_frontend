/*
 * orderUtils.js — small helpers shared by the order pages.
 */

/** "28 Nov 2026, 10:15" */
export function formatDate(iso) {
  return new Date(iso).toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}
