/*
 * ConfirmDialog.jsx — "Are you sure?" pop-up used before deleting something.
 * Escape or clicking outside cancels.
 */
import { AlertTriangle } from 'lucide-react'
import { useOverlay } from '../hooks/useOverlay'

export default function ConfirmDialog({ title, message, confirmLabel = 'Delete', onConfirm, onCancel }) {
  useOverlay(true, onCancel)

  return (
    <>
      <div className="backdrop" onClick={onCancel} />
      <div className="admin-dialog" role="alertdialog" aria-modal="true" aria-labelledby="confirm-title">
        <div className="admin-dialog-icon">
          <AlertTriangle size={26} />
        </div>
        <div>
          <h2 id="confirm-title">{title}</h2>
          <p className="admin-muted">{message}</p>
        </div>
        <div className="admin-dialog-actions">
          <button type="button" className="admin-btn admin-btn-ghost" onClick={onCancel} autoFocus>
            Cancel
          </button>
          <button type="button" className="admin-btn admin-btn-danger" onClick={onConfirm}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </>
  )
}
