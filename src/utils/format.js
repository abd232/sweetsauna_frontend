/*
 * format.js — small display helpers used across the site.
 */

const priceFormatter = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
})

/** 120 → "120 ₪", 99.5 → "99.5 ₪" (Israeli shekel) */
export function formatPrice(amount) {
  return `${priceFormatter.format(Number(amount) || 0)} ₪`
}

/** Show the Arabic name when the product has one, otherwise the English name. */
export function displayName(item) {
  return item.arabicName || item.name
}
