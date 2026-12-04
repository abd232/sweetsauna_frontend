/*
 * auth.js — admin login calls (backend: Features/Auth/AuthController.cs).
 *
 * Login flow:
 *   adminLogin(userName, password) → { status: 'twoFactor' } or { status: 'setup' }
 *     'twoFactor' → adminTwoFactor({ code })            (6-digit code from the app)
 *                   or adminTwoFactor({ recoveryCode }) (one of the saved recovery codes)
 *     'setup'     → getTwoFactorSetup() → show QR code → confirmTwoFactorSetup(code) → recovery codes
 *
 * After every sign-in / sign-out the security token is tied to the new user,
 * so each of these refreshes it (refreshCsrf).
 */
import { useQuery } from '@tanstack/react-query'
import { apiGet, apiSend, refreshCsrf } from './client'

export const ME_QUERY_KEY = ['auth', 'me']

/** Who is signed in: { isAuthenticated, userName, isAdmin, needsTwoFactorSetup } */
export function useMe() {
  return useQuery({
    queryKey: ME_QUERY_KEY,
    queryFn: () => apiGet('/api/auth/me'),
    staleTime: 0,
    retry: false,
  })
}

async function thenRefresh(promise) {
  const result = await promise
  await refreshCsrf()
  return result
}

export const adminLogin = (userName, password) =>
  thenRefresh(apiSend('POST', '/api/auth/admin/login', { userName, password }))

export const adminTwoFactor = ({ code, recoveryCode }) =>
  thenRefresh(apiSend('POST', '/api/auth/admin/2fa', { code, recoveryCode }))

/** { key: 'abcd efgh ...', uri: 'otpauth://totp/...' } */
export const getTwoFactorSetup = () => apiGet('/api/auth/admin/2fa/setup')

/** Returns { recoveryCodes: [...] } — show them once. */
export const confirmTwoFactorSetup = (code) =>
  thenRefresh(apiSend('POST', '/api/auth/admin/2fa/setup', { code }))

export const logout = () => thenRefresh(apiSend('POST', '/api/auth/logout'))
