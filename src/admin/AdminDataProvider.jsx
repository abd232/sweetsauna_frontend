/*
 * AdminDataProvider.jsx — the admin's data.
 *
 * CATALOG (products, categories, tags, special menus, discounts) → the real backend:
 *   loaded from GET /api/admin/<table>, saved with POST / PUT / DELETE.
 *   The backend keeps links in sync on both sides (e.g. discount ⇄ products), so after
 *   every change we reload all catalog tables, plus the shop's data so the store updates too.
 *
 * USERS, BLOCKED PHONE NUMBERS, ORDERS → still preview data in memory (sampleData.js)
 *   until auth and orders exist in the backend. Changes there reset on refresh.
 */
import { useCallback, useState } from 'react'
import { useQueries, useQueryClient } from '@tanstack/react-query'
import { apiGet, apiSend } from '../api/client'
import { AdminDataContext } from './AdminDataContext'
import { CATALOG_KEYS, RESOURCES, isLinkField, toSlug } from './resources'
import { PREVIEW_DATA } from './sampleData'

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

  /* ---------- Catalog: loaded from the backend ---------- */
  const catalogQueries = useQueries({
    queries: CATALOG_KEYS.map((key) => ({
      queryKey: ['admin', key],
      queryFn: () => apiGet(apiPath(key)),
    })),
  })

  const catalog = {}
  CATALOG_KEYS.forEach((key, i) => {
    catalog[key] = catalogQueries[i].data ?? []
  })

  const catalogStatus = {
    isLoading: catalogQueries.some((q) => q.isLoading),
    isError: catalogQueries.some((q) => q.isError),
    error: catalogQueries.find((q) => q.error)?.error,
    retry: () => catalogQueries.forEach((q) => q.isError && q.refetch()),
  }

  /** Reload every catalog table in the admin and the shop's cached data. */
  const refreshCatalog = useCallback(async () => {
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
          await refreshCatalog()
          error.savedRow = saved
          throw error
        }
      }

      await refreshCatalog()
      return saved
    },
    [refreshCatalog],
  )

  /** Delete a catalog row. Throws ApiError on failure. */
  const deleteRow = useCallback(
    async (key, id) => {
      await apiSend('DELETE', apiPath(key, id))
      await refreshCatalog()
    },
    [refreshCatalog],
  )

  /* ---------- Users / blocked numbers / orders: preview data in memory ---------- */
  const [preview, setPreview] = useState(PREVIEW_DATA)

  const setOrderStatus = useCallback((orderId, status) => {
    setPreview((current) => ({
      ...current,
      orders: current.orders.map((order) => (order.id === orderId ? { ...order, status } : order)),
    }))
  }, [])

  /** Block a user: mark them blocked and ban their phone number from registering. */
  const blockUser = useCallback((userId) => {
    setPreview((current) => {
      const user = current.users.find((u) => u.id === userId)
      if (!user || user.isBlocked) return current
      const alreadyBanned = current.blockedPhoneNumbers.some((b) => b.phoneNumber === user.phoneNumber)
      return {
        ...current,
        users: current.users.map((u) => (u.id === userId ? { ...u, isBlocked: true } : u)),
        blockedPhoneNumbers: alreadyBanned
          ? current.blockedPhoneNumbers
          : [
              ...current.blockedPhoneNumbers,
              { phoneNumber: user.phoneNumber, userName: user.name, blockedAt: new Date().toISOString() },
            ],
      }
    })
  }, [])

  /** Unblock a phone number: remove it from the ban list and make its users active again. */
  const unblockPhone = useCallback((phoneNumber) => {
    setPreview((current) => ({
      ...current,
      users: current.users.map((u) => (u.phoneNumber === phoneNumber ? { ...u, isBlocked: false } : u)),
      blockedPhoneNumbers: current.blockedPhoneNumbers.filter((b) => b.phoneNumber !== phoneNumber),
    }))
  }, [])

  // Rebuilt every render (cheap): the catalog comes straight from the queries above.
  const value = {
    data: { ...catalog, ...preview },
    catalogStatus,
    saveRow,
    deleteRow,
    setOrderStatus,
    blockUser,
    unblockPhone,
  }

  return <AdminDataContext.Provider value={value}>{children}</AdminDataContext.Provider>
}
