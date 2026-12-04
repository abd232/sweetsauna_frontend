/*
 * AdminApp.jsx — all admin routes (everything under /admin).
 * Loaded lazily from App.jsx, so shoppers' browsers never download the admin portal.
 *
 *   /admin/login                → AdminLogin (open)
 *   everything else             → locked by RequireAdmin
 *     /admin                    → dashboard
 *     /admin/orders, /orders/:id
 *     /admin/:resource          → list   (products, categories, tags, special-menus, discounts, users)
 *     /admin/:resource/new      → add form
 *     /admin/:resource/:id      → edit form
 */
import { Route, Routes } from 'react-router-dom'
import AdminDashboard from './AdminDashboard'
import AdminLayout from './AdminLayout'
import AdminLogin from './AdminLogin'
import OrderDetail from './OrderDetail'
import OrdersList from './OrdersList'
import RequireAdmin from './RequireAdmin'
import ResourceForm from './ResourceForm'
import ResourceList from './ResourceList'
import './admin.css'

export default function AdminApp() {
  return (
    <Routes>
      <Route path="login" element={<AdminLogin />} />

      <Route
        element={
          <RequireAdmin>
            <AdminLayout />
          </RequireAdmin>
        }
      >
        <Route index element={<AdminDashboard />} />
        {/* Orders have their own pages; the fixed path "orders" wins over ":resource" */}
        <Route path="orders" element={<OrdersList />} />
        <Route path="orders/:id" element={<OrderDetail />} />
        <Route path=":resource" element={<ResourceList />} />
        <Route path=":resource/new" element={<ResourceForm />} />
        <Route path=":resource/:id" element={<ResourceForm />} />
      </Route>
    </Routes>
  )
}
