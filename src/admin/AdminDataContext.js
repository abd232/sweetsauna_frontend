/*
 * AdminDataContext.js — lets any admin page read and change the admin data.
 *
 * Usage inside an admin component:
 *   const { data, catalogStatus, saveRow, deleteRow, setOrderStatus, blockUser, unblockPhone } = useAdminData()
 *
 *   data           all tables: { products, categories, ..., users, blockedPhoneNumbers, orders }
 *   catalogStatus  { isLoading, isError, error, retry } for the backend tables
 *   saveRow / deleteRow are async (they call the backend) and throw ApiError on failure.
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
