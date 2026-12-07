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
import { Toaster } from 'react-hot-toast'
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
    <>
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

      {/* Pop-up messages for the admin ("Saved", "Deleted", errors): English, top right */}
      <Toaster
        position="bottom-right"
        containerStyle={{ direction: 'ltr' }} // the site's html is rtl, which would flip "right" to the left
        toastOptions={{
          duration: 3500,
          style: {
            fontSize: 17,
            fontWeight: 500,
            color: 'var(--admin-text, #111827)',
            borderRadius: 12,
            border: '1px solid var(--color-border)',
            boxShadow: '0 10px 30px rgba(17, 24, 39, 0.12)',
            padding: '20px 20px', // taller toasts
            maxWidth: 460,
          },
          success: { iconTheme: { primary: '#16a34a', secondary: '#fff' } },
          error: { duration: 6000, iconTheme: { primary: '#dc2626', secondary: '#fff' } },
        }}
      />
    </>
  )
}
