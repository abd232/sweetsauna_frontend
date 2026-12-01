/*
 * AdminDataContext.js — lets any admin page read and change the admin data.
 *
 * Usage inside an admin component:
 *   const { data, saveRow, deleteRow, setOrderStatus, blockUser, unblockPhone } = useAdminData()
 *
 * The data is managed by <AdminDataProvider> (AdminDataProvider.jsx).
 */
import { createContext, useContext } from 'react'

export const AdminDataContext = createContext(null)

export function useAdminData() {
  const value = useContext(AdminDataContext)
  if (!value) throw new Error('useAdminData must be used inside <AdminDataProvider>')
  return value
}
