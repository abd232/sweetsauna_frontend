/*
 * OrdersList.jsx — /admin/orders : every order, newest first.
 * Filter by status with the tabs; change an order's status with its dropdown.
 * Orders are created by shoppers, so there's no "Add order".
 */
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Eye } from 'lucide-react'
import { formatPrice } from '../utils/format'
import { useAdminData } from './AdminDataContext'
import CatalogGate from './CatalogGate'
import OrderStatusSelect from './OrderStatusSelect'
import { formatDate } from './orderUtils'
import { ORDERS_INFO, ORDER_STATUSES } from './resources'

export default function OrdersList() {
  return (
    <CatalogGate>
      <OrdersListPage />
    </CatalogGate>
  )
}

function OrdersListPage() {
  const { data } = useAdminData()
  const [statusFilter, setStatusFilter] = useState('') // '' = all

  const orders = data.orders
    .filter((order) => !statusFilter || order.status === statusFilter)
    .toSorted((a, b) => b.createdAt.localeCompare(a.createdAt))

  const countFor = (status) => data.orders.filter((order) => order.status === status).length

  return (
    <>
      <div className="admin-page-header">
        <div>
          <h1>{ORDERS_INFO.title}</h1>
          <p className="admin-muted">{ORDERS_INFO.description}</p>
        </div>
      </div>

      <section className="admin-card">
        {/* Status tabs */}
        <div className="admin-tabs">
          <button
            type="button"
            className={!statusFilter ? 'admin-tab active' : 'admin-tab'}
            onClick={() => setStatusFilter('')}
          >
            All <span>{data.orders.length}</span>
          </button>
          {ORDER_STATUSES.map((status) => (
            <button
              key={status.value}
              type="button"
              className={statusFilter === status.value ? 'admin-tab active' : 'admin-tab'}
              onClick={() => setStatusFilter(status.value)}
            >
              {status.label} <span>{countFor(status.value)}</span>
            </button>
          ))}
        </div>

        {orders.length === 0 ? (
          <div className="admin-empty">
            <p>No orders here.</p>
          </div>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Date</th>
                <th className="num">Items</th>
                <th className="num">Total</th>
                <th>Status</th>
                <th className="actions-head">Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <td>
                    <Link to={String(order.id)} className="admin-link">
                      #{order.id}
                    </Link>
                  </td>
                  <td>
                    {order.customerName}
                    <div className="admin-muted admin-small">{order.phoneNumber}</div>
                  </td>
                  <td className="admin-muted">{formatDate(order.createdAt)}</td>
                  <td className="num">{order.items.reduce((sum, item) => sum + item.quantity, 0)}</td>
                  <td className="num">
                    <strong>{formatPrice(order.total)}</strong>
                  </td>
                  <td>
                    <OrderStatusSelect order={order} />
                  </td>
                  <td>
                    <div className="actions">
                      <Link to={String(order.id)} className="admin-btn admin-btn-sm admin-btn-ghost">
                        <Eye size={16} /> View
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </>
  )
}
