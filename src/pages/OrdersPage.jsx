/*
 * OrdersPage.jsx — /orders : placeholder.
 * Will list the customer's orders once the orders API (and auth) exist in the backend.
 */
import { Link } from 'react-router-dom'
import { Package } from 'lucide-react'
import './SimplePage.css'

export default function OrdersPage() {
  return (
    <div className="container simple-page">
      <Package size={56} strokeWidth={1.4} />
      <h1>طلباتي</h1>
      <p>صفحة الطلبات ستتوفر قريباً.</p>
      <Link to="/store" className="btn btn-primary">
        تصفح المتجر
      </Link>
    </div>
  )
}
