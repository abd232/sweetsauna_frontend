/*
 * client.js — one small helper for calling the backend.
 * Paths start with /api; in development Vite forwards them to the ASP.NET backend
 * (see the proxy in vite.config.js).
 */

/**
 * GET a backend endpoint and return its JSON.
 * @param {string} path   e.g. "/api/products"
 * @param {object} params query string values; empty values are skipped,
 *                        arrays become repeated keys (?tagIds=1&tagIds=2)
 */
export async function apiGet(path, params = {}) {
  const query = new URLSearchParams()

  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '') continue
    if (Array.isArray(value)) {
      value.forEach((v) => query.append(key, v))
    } else {
      query.append(key, value)
    }
  }

  const url = query.size ? `${path}?${query}` : path
  const response = await fetch(url)

  if (!response.ok) {
    throw new Error(`Request failed (${response.status}): ${url}`)
  }

  return response.json()
}
