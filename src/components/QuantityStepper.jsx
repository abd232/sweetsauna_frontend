/*
 * QuantityStepper.jsx — the  [ − ]  2  [ + ]  control.
 * Used on product cards and inside the cart.
 * Going below 1 calls onChange(0), which removes the item from the cart.
 * max (optional): "+" is disabled at this value (the stock left).
 */
import { Minus, Plus, Trash2 } from 'lucide-react'
import './QuantityStepper.css'

export default function QuantityStepper({ value, onChange, size = 'md', max = Infinity }) {
  return (
    <div className={`stepper stepper-${size}`}>
      <button
        type="button"
        className="stepper-btn"
        onClick={() => onChange(value + 1)}
        disabled={value >= max} // max = pieces left in stock
        aria-label="زيادة الكمية"
      >
        <Plus size={16} />
      </button>

      <span className="stepper-value" aria-live="polite">
        {value}
      </span>

      <button
        type="button"
        className="stepper-btn"
        onClick={() => onChange(value - 1)}
        aria-label={value === 1 ? 'إزالة من السلة' : 'تقليل الكمية'}
      >
        {/* At 1, the minus becomes a trash icon so it's clear it will remove the item */}
        {value === 1 ? <Trash2 size={15} /> : <Minus size={16} />}
      </button>
    </div>
  )
}
