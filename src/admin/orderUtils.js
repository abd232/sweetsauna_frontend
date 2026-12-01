/*
 * orderUtils.js — small helpers shared by the order pages.
 */

/** Order total = sum of (price × quantity) of its items. */
export function orderTotal(order) {
  return order.items.reduce((sum, item) => sum + item.price * item.quantity, 0)
}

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
