/*
 * OrderStatusSelect.jsx — the colored status dropdown for an order
 * (Pending / Shipping / Delivered / Cancelled). Changing it updates the order right away.
 */
import { useAdminData } from './AdminDataContext'
import { ORDER_STATUSES } from './resources'

export default function OrderStatusSelect({ order }) {
  const { setOrderStatus } = useAdminData()

  return (
    <select
      className={`admin-status admin-status-${order.status}`}
      value={order.status}
      onChange={(e) => setOrderStatus(order.id, e.target.value)}
      aria-label={`Status of order #${order.id}`}
    >
      {ORDER_STATUSES.map((status) => (
        <option key={status.value} value={status.value}>
          {status.label}
        </option>
      ))}
    </select>
  )
}
