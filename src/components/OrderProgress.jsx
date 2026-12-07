/*
 * OrderProgress.jsx — the colored status bar for an order, used by the admin and the shop.
 *
 *   Pending    ■□□  amber   (1 of 3)
 *   Shipping   ■■□  blue    (2 of 3)
 *   Delivered  ■■■  green   (done ✓)
 *   Cancelled  ■■■  red     (✕)
 *
 * The caller passes the status text in its own language (English in the admin, Arabic in the shop).
 * The segments are a flex row, so in the Arabic (RTL) shop they fill from right to left by themselves.
 */
import { Check, Clock, Truck, X } from 'lucide-react'
import './OrderProgress.css'

const STEPS = 3
const FILLED = { pending: 1, shipping: 2, delivered: 3, cancelled: 3 }
const ICONS = { pending: Clock, shipping: Truck, delivered: Check, cancelled: X }

export default function OrderProgress({ status, label }) {
  const filled = FILLED[status] ?? 0
  const Icon = ICONS[status] ?? Clock

  return (
    <div className={`order-progress order-progress-${status}`}>
      <div
        className="order-progress-bar"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={STEPS}
        aria-valuenow={filled}
        aria-valuetext={label}
      >
        {Array.from({ length: STEPS }, (_, i) => (
          <span
            key={i}
            className={[
              'order-progress-step',
              i < filled && 'filled',
              // The step being worked on right now pulses gently (not for finished / cancelled orders).
              i === filled - 1 && filled < STEPS && 'current',
            ]
              .filter(Boolean)
              .join(' ')}
          />
        ))}
      </div>
      <span className="order-progress-label">
        <Icon size={14} strokeWidth={2.6} aria-hidden="true" />
        {label}
      </span>
    </div>
  )
}
