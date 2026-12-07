/*
 * OrdersList.jsx — /admin/orders : every order.
 * Filter by status with the tabs, search by order number / customer / phone, and sort.
 * Each row shows a progress bar of the status; change the status with its dropdown.
 * Orders are created by shoppers, so there's no "Add order".
 */
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Eye, Search } from 'lucide-react'
import OrderProgress from '../components/OrderProgress'
import { formatPrice } from '../utils/format'
import { countByStatus, filterOrders, itemCount } from '../utils/orders'
import { useAdminData } from './AdminDataContext'
import CatalogGate from './CatalogGate'
import OrderStatusSelect from './OrderStatusSelect'
import { formatDate } from './orderUtils'
import { ORDERS_INFO, ORDER_STATUSES } from './resources'

const STATUS_LABEL = Object.fromEntries(ORDER_STATUSES.map((s) => [s.value, s.label]))

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'total', label: 'Highest total' },
]

export default function OrdersList() {
  return (
    <CatalogGate>
      <OrdersListPage />
    </CatalogGate>
  )
}

function OrdersListPage() {
  const { data } = useAdminData()
  const [status, setStatus] = useState('') // '' = all
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('newest')

  const orders = filterOrders(
    data.orders,
    { status, search, sort },
    (order) => `${order.id} ${order.customerName} ${order.phoneNumber}`,
  )
  const counts = countByStatus(data.orders)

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
            className={!status ? 'admin-tab active' : 'admin-tab'}
            onClick={() => setStatus('')}
          >
            All <span>{data.orders.length}</span>
          </button>
          {ORDER_STATUSES.map((s) => (
            <button
              key={s.value}
              type="button"
              className={status === s.value ? 'admin-tab active' : 'admin-tab'}
              onClick={() => setStatus(s.value)}
            >
              {s.label} <span>{counts[s.value] ?? 0}</span>
            </button>
          ))}
        </div>

        {/* Search + sort */}
        <div className="admin-toolbar">
          <div className="admin-search">
            <Search size={19} />
            <input
              type="search"
              placeholder="Search order #, customer or phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="admin-toolbar-end">
            <span className="admin-muted">
              {orders.length} {orders.length === 1 ? 'order' : 'orders'}
            </span>
            <select
              className="admin-sort"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              aria-label="Sort orders"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {orders.length === 0 ? (
          <div className="admin-empty">
            <p>{search.trim() ? 'No orders match your search.' : 'No orders here.'}</p>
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
                <th>Progress</th>
                <th>Change status</th>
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
                  <td className="num">{itemCount(order)}</td>
                  <td className="num">
                    <strong>{formatPrice(order.total)}</strong>
                  </td>
                  <td>
                    <OrderProgress status={order.status} label={STATUS_LABEL[order.status] ?? order.status} />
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
