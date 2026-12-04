/*
 * client.js — small helpers for calling the backend.
 * Paths start with /api; in development Vite forwards them to the ASP.NET backend
 * (see the proxy in vite.config.js).
 *
 * Security handled here automatically:
 *   - CSRF: every POST / PUT / DELETE sends the X-XSRF-TOKEN header (from the XSRF-TOKEN cookie).
 *   - If an admin call answers 401 (signed out / session expired), an "admin:unauthorized"
 *     event is fired so the admin portal can go back to its login page.
 */

const UNSAFE = ['POST', 'PUT', 'PATCH', 'DELETE']

function readCookie(name) {
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`))
  return match ? decodeURIComponent(match[1]) : null
}

/** Ask the backend for a fresh anti-forgery token (sets the XSRF-TOKEN cookie). */
export async function refreshCsrf() {
  await fetch('/api/auth/csrf', { credentials: 'same-origin' })
}

/** Tell the admin portal its session is gone (see RequireAdmin.jsx). */
function reportUnauthorized(path, status) {
  if (status === 401 && path.startsWith('/api/admin')) {
    window.dispatchEvent(new Event('admin:unauthorized'))
  }
}

/**
 * Error thrown when the backend answers with an error status.
 * For validation errors (400), `fieldErrors` maps field names to a message:
 *   { name: 'Name is required.', price: "Price can't be less than 0." }
 */
export class ApiError extends Error {
  constructor(status, message, fieldErrors = {}) {
    super(message)
    this.status = status
    this.fieldErrors = fieldErrors
  }
}

async function toApiError(response, url) {
  let body = null
  try {
    body = await response.json()
  } catch {
    // not JSON (e.g. the backend isn't running and the proxy answered)
  }

  // ASP.NET validation problem: { errors: { name: ["..."], ... } } → first message per field
  const fieldErrors = {}
  for (const [field, messages] of Object.entries(body?.errors ?? {})) {
    fieldErrors[field] = Array.isArray(messages) ? messages[0] : String(messages)
  }

  const message =
    response.status === 404
      ? 'Not found. It may have been deleted — reload the page.'
      : response.status >= 500
        ? 'The server had a problem. Check that the backend and database are running.'
        : body?.title ?? `Request failed (${response.status}): ${url}`

  const error = new ApiError(response.status, message, fieldErrors)
  error.code = body?.code // e.g. "csrf" when the security token was missing/expired
  error.retryAfterSeconds = body?.retryAfterSeconds // "try again in N seconds" (429)
  return error
}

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
    reportUnauthorized(path, response.status)
    throw await toApiError(response, url)
  }
  return response.json()
}

/**
 * Send data to the backend: POST / PUT / DELETE.
 * @param {string} method "POST" | "PUT" | "DELETE"
 * @param {string} path   e.g. "/api/admin/products/3"
 * @param {object|FormData} [body] a plain object is sent as JSON; FormData as a file upload
 * @returns the JSON response, or null for "204 No Content"
 */
export async function apiSend(method, path, body, { retried = false } = {}) {
  const isForm = body instanceof FormData

  // CSRF token: fetch one first if we don't have it yet.
  if (UNSAFE.includes(method) && !readCookie('XSRF-TOKEN')) await refreshCsrf()

  const headers = {}
  if (body && !isForm) headers['Content-Type'] = 'application/json'
  if (UNSAFE.includes(method)) headers['X-XSRF-TOKEN'] = readCookie('XSRF-TOKEN') ?? ''

  const response = await fetch(path, {
    method,
    headers,
    credentials: 'same-origin',
    body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
  })

  if (!response.ok) {
    const error = await toApiError(response, path)
    // The token can expire or change after signing in/out: get a new one and try once more.
    if (error.code === 'csrf' && !retried) {
      await refreshCsrf()
      return apiSend(method, path, body, { retried: true })
    }
    reportUnauthorized(path, response.status)
    throw error
  }
  return response.status === 204 ? null : response.json()
}
