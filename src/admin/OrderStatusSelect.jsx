/*
 * OrderStatusSelect.jsx — the colored status dropdown for an order
 * (Pending / Shipping / Delivered / Cancelled). Changing it saves to the backend right away;
 * the shopper sees the new status on their "My orders" page.
 */
import { useState } from 'react'
import { Loader2 } from 'lucide-react'
import { useAdminData } from './AdminDataContext'
import { ORDER_STATUSES } from './resources'

export default function OrderStatusSelect({ order }) {
  const { setOrderStatus } = useAdminData()
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  const change = async (status) => {
    setSaving(true)
    setError(null)
    try {
      await setOrderStatus(order.id, status)
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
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
      {error && (
        <span className="admin-status-error" role="alert">
          Couldn't save: {error}
        </span>
      )}
    </span>
  )
}
