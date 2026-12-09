/*
 * AdminDataProvider.jsx — the admin's data, all from the backend.
 *
 * Tables loaded (GET):  see ADMIN_TABLES below.
 *
 * CATALOG (products, categories, tags, special menus, discounts): saved with POST / PUT / DELETE.
 *   The backend keeps links in sync on both sides (e.g. discount ⇄ products), so after
 *   every change we reload all admin tables, plus the shop's data so the store updates too.
 * USERS: read-only, plus block / unblock (blocking signs the shopper out everywhere).
 * ORDERS: status changes.
 */
import { useCallback } from 'react'
import { useQueries, useQueryClient } from '@tanstack/react-query'
import { apiGet, apiSend } from '../api/client'
import { AdminDataContext } from './AdminDataContext'
import { RESOURCES, isLinkField, toSlug } from './resources'

/** Every table the admin shows, and where it's loaded from. */
const ADMIN_TABLES = {
  products: '/api/admin/products',
  categories: '/api/admin/categories',
  tags: '/api/admin/tags',
  specialMenus: '/api/admin/special-menus',
  discounts: '/api/admin/discounts',
  users: '/api/admin/users',
  blockedPhoneNumbers: '/api/admin/blocked-phones',
  orders: '/api/admin/orders',
}
const TABLE_KEYS = Object.keys(ADMIN_TABLES)

const apiPath = (key, id) => `/api/admin/${toSlug(key)}${id != null ? `/${id}` : ''}`

/** The JSON body for a save: only the form fields (no id, no imageUrl). */
function toRequestBody(key, row) {
  const body = {}
  for (const field of RESOURCES[key].fields) {
    if (field.type === 'image') continue
    body[field.name] = isLinkField(field) ? (row[field.name] ?? []) : row[field.name]
  }
  return body
}

export default function AdminDataProvider({ children }) {
  const queryClient = useQueryClient()

  /* ---------- Load every table ---------- */
  const queries = useQueries({
    queries: TABLE_KEYS.map((key) => ({
      queryKey: ['admin', key],
      queryFn: () => apiGet(ADMIN_TABLES[key]),
      // Shoppers change stock/orders/users at any time: always reload when an admin page opens.
      staleTime: 0,
      refetchOnWindowFocus: true,
    })),
  })

  const data = {}
  TABLE_KEYS.forEach((key, i) => {
    data[key] = queries[i].data ?? []
  })

  // (Named "catalogStatus" for history; it covers all admin tables.)
  const catalogStatus = {
    isLoading: queries.some((q) => q.isLoading),
    isError: queries.some((q) => q.isError),
    error: queries.find((q) => q.error)?.error,
    retry: () => queries.forEach((q) => q.isError && q.refetch()),
  }

  /** Reload every admin table and the shop's cached catalog data. */
  const refreshAll = useCallback(async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['admin'] }),
      ...['products', 'categories', 'tags', 'special-menus'].map((key) =>
        queryClient.invalidateQueries({ queryKey: [key] }),
      ),
    ])
  }, [queryClient])

  /**
   * Add (row without id) or update (row with id) a catalog row.
   * For products, `image` is the form's image value { file, previewUrl }:
   *   a new file → uploaded after saving; previewUrl removed → image deleted.
   * Throws ApiError (with fieldErrors) when the backend rejects it.
   */
  const saveRow = useCallback(
    async (key, row, image) => {
      const body = toRequestBody(key, row)
      let saved =
        row.id == null ? await apiSend('POST', apiPath(key), body) : await apiSend('PUT', apiPath(key, row.id), body)

      if (key === 'products' && image) {
        try {
          if (image.file) {
            const form = new FormData()
            form.append('file', image.file)
            saved = await apiSend('POST', `${apiPath(key, saved.id)}/image`, form)
          } else if (!image.previewUrl && saved.imageUrl) {
            saved = await apiSend('DELETE', `${apiPath(key, saved.id)}/image`)
          }
        } catch (error) {
          // The product itself was saved; refresh so the list shows it, then report the image problem.
          await refreshAll()
          error.savedRow = saved
          throw error
        }
      }

      await refreshAll()
      return saved
    },
    [refreshAll],
  )

  /** Delete a catalog row. Throws ApiError on failure. */
  const deleteRow = useCallback(
    async (key, id) => {
      await apiSend('DELETE', apiPath(key, id))
      await refreshAll()
    },
    [refreshAll],
  )

  /* ---------- Orders ---------- */
  const setOrderStatus = useCallback(
    async (orderId, status) => {
      const updated = await apiSend('PUT', `/api/admin/orders/${orderId}/status`, { status })
      queryClient.setQueryData(['admin', 'orders'], (orders = []) =>
        orders.map((order) => (order.id === orderId ? updated : order)),
      )
      // Cancelling gives stock back, re-opening takes it again → reload the products' stock.
      queryClient.invalidateQueries({ queryKey: ['admin', 'products'] })
    },
    [queryClient],
  )

  /* ---------- Users: block / unblock ---------- */
  const reloadUsers = useCallback(
    () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ['admin', 'users'] }),
        queryClient.invalidateQueries({ queryKey: ['admin', 'blockedPhoneNumbers'] }),
      ]),
    [queryClient],
  )

  /** Ban the user's phone number and sign them out on every device. */
  const blockUser = useCallback(
    async (userId) => {
      await apiSend('POST', `/api/admin/users/${userId}/block`)
      await reloadUsers()
    },
    [reloadUsers],
  )

  /** Allow a phone number again (they sign in again with an SMS code). */
  const unblockPhone = useCallback(
    async (phoneNumber) => {
      await apiSend('POST', `/api/admin/blocked-phones/${encodeURIComponent(phoneNumber)}/unblock`)
      await reloadUsers()
    },
    [reloadUsers],
  )

  // Rebuilt every render (cheap): the data comes straight from the queries above.
  const value = { data, catalogStatus, saveRow, deleteRow, setOrderStatus, blockUser, unblockPhone }

  return <AdminDataContext.Provider value={value}>{children}</AdminDataContext.Provider>
}
