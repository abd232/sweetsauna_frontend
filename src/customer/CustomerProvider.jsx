/*
 * CustomerProvider.jsx — who the shopper is + the sign-in pop-up.
 *
 * Adding to the cart, opening the cart and the orders page need a signed-in shopper.
 * Those places call requireCustomer(action): if signed in, the action runs now;
 * if not, <SignInModal> opens and the action runs as soon as they finish signing in.
 */
import { useCallback, useMemo, useRef, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import {
  CART_KEY,
  CUSTOMER_ME_KEY,
  MY_ADDRESSES_KEY,
  MY_DEVICES_KEY,
  MY_ORDERS_KEY,
  getCustomerMe,
  signOutAllDevices,
  signOutCustomer,
} from '../api/customer'
import { CustomerContext } from './CustomerContext'
import SignInModal from './SignInModal'

export default function CustomerProvider({ children }) {
  const queryClient = useQueryClient()
  const me = useQuery({ queryKey: CUSTOMER_ME_KEY, queryFn: getCustomerMe, staleTime: 5 * 60 * 1000 })
  const isSignedIn = me.data?.isSignedIn === true

  const [modalOpen, setModalOpen] = useState(false)
  const pendingAction = useRef(null) // what to do after signing in

  const requireCustomer = useCallback(
    (action) => {
      if (isSignedIn) {
        action?.()
        return
      }
      pendingAction.current = action ?? null
      setModalOpen(true)
    },
    [isSignedIn],
  )

  const onSignedIn = useCallback(
    (customer) => {
      if (customer) queryClient.setQueryData(CUSTOMER_ME_KEY, customer)
      else queryClient.invalidateQueries({ queryKey: CUSTOMER_ME_KEY })
      toast.success(customer?.name ? `أهلاً، ${customer.name}` : 'تم تسجيل الدخول')
      queryClient.invalidateQueries({ queryKey: CART_KEY })
      queryClient.invalidateQueries({ queryKey: MY_ORDERS_KEY })
      setModalOpen(false)
      const action = pendingAction.current
      pendingAction.current = null
      // Run after React has seen the new "signed in" state.
      if (action) setTimeout(action, 0)
    },
    [queryClient],
  )

  const closeModal = useCallback(() => {
    pendingAction.current = null
    setModalOpen(false)
  }, [])

  /** Forget everything about the shopper in this browser. */
  const clearShopper = useCallback(() => {
    queryClient.setQueryData(CUSTOMER_ME_KEY, { isSignedIn: false })
    queryClient.removeQueries({ queryKey: CART_KEY })
    queryClient.removeQueries({ queryKey: MY_ORDERS_KEY })
    queryClient.removeQueries({ queryKey: MY_DEVICES_KEY })
    queryClient.removeQueries({ queryKey: MY_ADDRESSES_KEY })
  }, [queryClient])

  const signOut = useCallback(async () => {
    try {
      await signOutCustomer()
    } finally {
      clearShopper()
      toast.success('تم تسجيل الخروج')
    }
  }, [clearShopper])

  /** Sign out on every phone/browser. Unlike signOut, a failure keeps the shopper signed in and shows the error. */
  const signOutAll = useCallback(async () => {
    try {
      await signOutAllDevices()
      clearShopper()
      toast.success('تم تسجيل الخروج من جميع الأجهزة')
    } catch (err) {
      toast.error(err.message)
    }
  }, [clearShopper])

  /** Called when the backend says "not signed in" (e.g. the admin blocked this number). */
  const markSignedOut = useCallback(() => {
    queryClient.setQueryData(CUSTOMER_ME_KEY, { isSignedIn: false })
    queryClient.removeQueries({ queryKey: CART_KEY })
  }, [queryClient])

  const value = useMemo(
    () => ({
      customer: isSignedIn ? me.data : null,
      isSignedIn,
      isLoading: me.isLoading,
      requireCustomer,
      signOut,
      signOutAll,
      markSignedOut,
    }),
    [isSignedIn, me.data, me.isLoading, requireCustomer, signOut, signOutAll, markSignedOut],
  )

  return (
    <CustomerContext.Provider value={value}>
      {children}
      {modalOpen && <SignInModal onSignedIn={onSignedIn} onClose={closeModal} />}
    </CustomerContext.Provider>
  )
}
