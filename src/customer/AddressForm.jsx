/*
 * AddressForm.jsx — a small form for one address: name (البيت / العمل…) + the address text.
 * Used to add or edit an address, in the cart and on the "حسابي" page.
 *
 *   <AddressForm initial={address} onSave={(values) => update({ id, ...values })} onCancel={close} />
 *
 * onSave must return a promise. If it fails, the server's field errors show under the fields.
 */
import { useState } from 'react'
import { Loader2 } from 'lucide-react'
import './AddressForm.css'

export default function AddressForm({ initial, onSave, onCancel, submitLabel = 'حفظ العنوان', autoFocus = true }) {
  const [label, setLabel] = useState(initial?.label ?? '')
  const [text, setText] = useState(initial?.text ?? '')
  const [errors, setErrors] = useState({})
  const [general, setGeneral] = useState(null)
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    e.stopPropagation() // the cart drawer / account page may sit inside other forms
    setBusy(true)
    setErrors({})
    setGeneral(null)
    try {
      await onSave({ label: label.trim(), text: text.trim() })
    } catch (err) {
      const fields = err.fieldErrors ?? {}
      setErrors(fields)
      if (!Object.keys(fields).length) setGeneral(err.message)
      setBusy(false)
    }
  }

  return (
    <form className="address-form" onSubmit={submit}>
      <label className="address-field">
        <span>اسم العنوان</span>
        <input
          autoFocus={autoFocus}
          maxLength={50}
          placeholder="مثلاً: البيت، العمل"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
        />
      </label>
      {errors.label && <p className="address-error">{errors.label}</p>}

      <label className="address-field">
        <span>العنوان</span>
        <textarea
          rows={2}
          maxLength={300}
          autoComplete="street-address"
          placeholder="المدينة، الشارع، البناية…"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
      </label>
      {errors.text && <p className="address-error">{errors.text}</p>}
      {general && <p className="address-error">{general}</p>}

      <div className="address-form-actions">
        <button type="submit" className="btn btn-primary" disabled={busy}>
          {busy ? <Loader2 size={18} className="spin" /> : submitLabel}
        </button>
        {onCancel && (
          <button type="button" className="btn btn-outline" disabled={busy} onClick={onCancel}>
            إلغاء
          </button>
        )}
      </div>
    </form>
  )
}
