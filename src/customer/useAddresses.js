/*
 * useAddresses.js — the signed-in shopper's saved delivery addresses, plus add / edit / delete / make-main.
 * Used by the cart (pick or add an address) and the "حسابي" page (manage them).
 *
 *   const { addresses, isLoading, add, update, remove, makeDefault } = useAddresses()
 *   const created = await add({ label: 'البيت', text: 'رام الله…' })   // throws on error (form shows the field errors)
 *
 * Each action shows a toast on success. After any change the "me" data is refreshed too,
 * because the main address (shown in the cart) may have changed.
 */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import {
  CUSTOMER_ME_KEY,
  MY_ADDRESSES_KEY,
  addAddress,
  deleteAddress,
  getMyAddresses,
  setDefaultAddress,
  updateAddress,
} from '../api/customer'
import { useCustomer } from './CustomerContext'

export function useAddresses() {
  const queryClient = useQueryClient()
  const { isSignedIn } = useCustomer()

  const query = useQuery({ queryKey: MY_ADDRESSES_KEY, queryFn: getMyAddresses, enabled: isSignedIn })

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: MY_ADDRESSES_KEY })
    queryClient.invalidateQueries({ queryKey: CUSTOMER_ME_KEY })
  }

  // Add / edit: errors are thrown back to the form (it shows them under the fields).
  const addMutation = useMutation({
    mutationFn: addAddress,
    onSuccess: () => {
      refresh()
      toast.success('تمت إضافة العنوان')
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, ...values }) => updateAddress(id, values),
    onSuccess: () => {
      refresh()
      toast.success('تم تعديل العنوان')
    },
  })

  // Delete / make main: no form, so errors show as a toast.
  const removeMutation = useMutation({
    mutationFn: deleteAddress,
    onSuccess: () => {
      refresh()
      toast.success('تم حذف العنوان')
    },
    onError: (err) => toast.error(err.message),
  })

  const defaultMutation = useMutation({
    mutationFn: setDefaultAddress,
    onSuccess: () => {
      refresh()
      toast.success('تم تعيينه كعنوان رئيسي')
    },
    onError: (err) => toast.error(err.message),
  })

  return {
    addresses: query.data ?? [],
    isLoading: isSignedIn && query.isLoading,
    isError: query.isError,
    refetch: query.refetch,
    add: addMutation.mutateAsync,
    update: updateMutation.mutateAsync,
    remove: (id) => removeMutation.mutate(id),
    makeDefault: (id) => defaultMutation.mutate(id),
    isBusy: removeMutation.isPending || defaultMutation.isPending,
  }
}
