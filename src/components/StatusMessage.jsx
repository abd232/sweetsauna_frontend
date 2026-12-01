/*
 * StatusMessage.jsx — a centered message box for "nothing found" or "something went wrong",
 * with an optional button (e.g. "try again").
 */
import { AlertCircle, SearchX } from 'lucide-react'
import './StatusMessage.css'

export default function StatusMessage({ type = 'empty', title, text, actionLabel, onAction }) {
  const Icon = type === 'error' ? AlertCircle : SearchX

  return (
    <div className={`status-message status-${type}`} role={type === 'error' ? 'alert' : undefined}>
      <Icon size={44} strokeWidth={1.5} />
      <h3>{title}</h3>
      {text && <p>{text}</p>}
      {actionLabel && (
        <button type="button" className="btn btn-dark" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  )
}
