/*
 * OrderStatusSelect.jsx — the colored status dropdown for an order
 * (Pending / Shipping / Delivered / Cancelled). Changing it saves to the backend right away;
 * the shopper sees the new status on their "My orders" page.
 */
import { useState } from 'react'
import { Loader2 } from 'lucide-react'
import { toastAction } from '../utils/toastAction'
import { useAdminData } from './AdminDataContext'
import { ORDER_STATUSES } from './resources'

export default function OrderStatusSelect({ order }) {
  const { setOrderStatus } = useAdminData()
  const [saving, setSaving] = useState(false)

  const change = async (status) => {
    const label = ORDER_STATUSES.find((s) => s.value === status)?.label ?? status
    setSaving(true)
    await toastAction(setOrderStatus(order.id, status), {
      loading: `Updating order #${order.id}…`,
      success: `Order #${order.id} → ${label}`,
      error: (err) => `Couldn't change order #${order.id}: ${err.message}`,
    })
    setSaving(false)
  }

  return (
    <span className="admin-status-wrap">
      <select
        className={`admin-status admin-status-${order.status}`}
        value={order.status}
        disabled={saving}
        onChange={(e) => change(e.target.value)}
        aria-label={`Status of order #${order.id}`}
      >
        {ORDER_STATUSES.map((status) => (
          <option key={status.value} value={status.value}>
            {status.label}
          </option>
        ))}
      </select>
      {saving && <Loader2 size={16} className="admin-spin" />}
    </span>
  )
}
