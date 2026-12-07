/*
 * orders.js — filtering and sorting for the order tables (admin and shop use the same rules).
 */

export const ORDER_SORTS = ['newest', 'oldest', 'total']

/** Number of pieces in an order (2 × caps + 1 × shirt = 3). */
export const itemCount = (order) => order.items.reduce((sum, item) => sum + item.quantity, 0)

/**
 * Orders matching the status tab and the search text, in the chosen order.
 * `searchText(order)` returns the text to search in (order number, names, phone…).
 */
export function filterOrders(orders, { status, search, sort }, searchText) {
  const query = search.trim().toLowerCase().replace(/^#/, '')

  const compare = {
    newest: (a, b) => b.createdAt.localeCompare(a.createdAt),
    oldest: (a, b) => a.createdAt.localeCompare(b.createdAt),
    total: (a, b) => b.total - a.total,
  }[sort]

  return orders
    .filter((order) => !status || order.status === status)
    .filter((order) => !query || searchText(order).toLowerCase().includes(query))
    .toSorted(compare)
}

/** How many orders have each status: { pending: 2, shipping: 1, ... } */
export function countByStatus(orders) {
  const counts = {}
  for (const order of orders) counts[order.status] = (counts[order.status] ?? 0) + 1
  return counts
}
