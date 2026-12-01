/*
 * App.jsx — the list of pages (routes).
 *   Shop pages  → inside <Layout> (header + footer + cart), Arabic
 *   Admin pages → inside <AdminLayout> (sidebar), English, under /admin
 */
import { Route, Routes } from 'react-router-dom'
import AdminDashboard from './admin/AdminDashboard'
import AdminLayout from './admin/AdminLayout'
import OrderDetail from './admin/OrderDetail'
import OrdersList from './admin/OrdersList'
import ResourceForm from './admin/ResourceForm'
import ResourceList from './admin/ResourceList'
import Layout from './components/Layout'
import HomePage from './pages/HomePage'
import NotFoundPage from './pages/NotFoundPage'
import OrdersPage from './pages/OrdersPage'
import StorePage from './pages/StorePage'

export default function App() {
  return (
    <Routes>
      {/* Shop */}
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/store" element={<StorePage />} />
        <Route path="/orders" element={<OrdersPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>

      {/* Admin — e.g. /admin/products, /admin/products/new, /admin/products/3 */}
      <Route path="/admin" element={<AdminLayout />}>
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
