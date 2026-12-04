/*
 * CustomerContext.js — lets any shop component know who the shopper is.
 *
 *   const { customer, isSignedIn, requireCustomer, signOut } = useCustomer()
 *
 *   requireCustomer(action)  runs `action` right away if the shopper is signed in;
 *                            otherwise opens the sign-in pop-up and runs it after signing in.
 *
 * Managed by <CustomerProvider> (CustomerProvider.jsx).
 */
import { createContext, useContext } from 'react'

export const CustomerContext = createContext(null)

export function useCustomer() {
  const value = useContext(CustomerContext)
  if (!value) throw new Error('useCustomer must be used inside <CustomerProvider>')
  return value
}
