/*
 * AdminDataProvider.jsx — holds the admin data IN MEMORY (preview mode).
 *
 * Save / delete / status changes really update the lists, but everything
 * resets when the page is refreshed. When the backend is connected, these same
 * functions will call /api/admin/... instead, and the pages won't need to change.
 *
 * Linked fields are kept in sync both ways (see "inverse" in resources.js):
 * checking a product inside a discount also adds the discount to that product.
 */
import { useCallback, useMemo, useState } from 'react'
import { AdminDataContext } from './AdminDataContext'
import { RESOURCES, isLinkField } from './resources'
import { SAMPLE_DATA } from './sampleData'

/** Make every row on the other side of each relation agree with `row`. */
function syncInverse(data, key, row) {
  const next = { ...data }
  for (const field of RESOURCES[key].fields) {
    if (!isLinkField(field) || !field.inverse) continue
    const linkedIds = row[field.name] ?? []
    next[field.resource] = next[field.resource].map((other) => {
      const current = other[field.inverse] ?? []
      const shouldLink = linkedIds.includes(other.id)
      const isLinked = current.includes(row.id)
      if (shouldLink === isLinked) return other
      return {
        ...other,
        [field.inverse]: shouldLink ? [...current, row.id] : current.filter((id) => id !== row.id),
      }
    })
  }
  return next
}

/** Remove a deleted row's id from every relation field that points at its table. */
function removeReferences(data, key, id) {
  const next = { ...data }
  for (const [otherKey, resource] of Object.entries(RESOURCES)) {
    for (const field of resource.fields) {
      if (!isLinkField(field) || field.resource !== key) continue
      next[otherKey] = next[otherKey].map((row) =>
        row[field.name]?.includes(id) ? { ...row, [field.name]: row[field.name].filter((v) => v !== id) } : row,
      )
    }
  }
  return next
}

export default function AdminDataProvider({ children }) {
  const [data, setData] = useState(SAMPLE_DATA)

  /** Add (row without id) or update (row with id). Returns the saved row's id. */
  const saveRow = useCallback(
    (key, row) => {
      const id = row.id ?? Math.max(0, ...data[key].map((r) => r.id)) + 1
      const saved = { ...row, id }
      setData((current) => {
        const exists = current[key].some((r) => r.id === id)
        const rows = exists ? current[key].map((r) => (r.id === id ? saved : r)) : [...current[key], saved]
        return syncInverse({ ...current, [key]: rows }, key, saved)
      })
      return id
    },
    [data],
  )

  const deleteRow = useCallback((key, id) => {
    setData((current) => removeReferences({ ...current, [key]: current[key].filter((r) => r.id !== id) }, key, id))
  }, [])

  const setOrderStatus = useCallback((orderId, status) => {
    setData((current) => ({
      ...current,
      orders: current.orders.map((order) => (order.id === orderId ? { ...order, status } : order)),
    }))
  }, [])

  /** Block a user: mark them blocked and ban their phone number from registering. */
  const blockUser = useCallback((userId) => {
    setData((current) => {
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

  /**
   * Unblock a phone number: remove it from the ban list and make every user
   * with that number active again.
   */
  const unblockPhone = useCallback((phoneNumber) => {
    setData((current) => ({
      ...current,
      users: current.users.map((u) => (u.phoneNumber === phoneNumber ? { ...u, isBlocked: false } : u)),
      blockedPhoneNumbers: current.blockedPhoneNumbers.filter((b) => b.phoneNumber !== phoneNumber),
    }))
  }, [])

  const value = useMemo(
    () => ({ data, saveRow, deleteRow, setOrderStatus, blockUser, unblockPhone }),
    [data, saveRow, deleteRow, setOrderStatus, blockUser, unblockPhone],
  )

  return <AdminDataContext.Provider value={value}>{children}</AdminDataContext.Provider>
}
