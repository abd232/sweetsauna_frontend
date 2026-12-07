/*
 * ResourceForm.jsx — ONE form used for both adding and editing:
 *   /admin/products/new  → empty form   ("Add product")
 *   /admin/products/3    → filled form  ("Edit product", plus a Delete button)
 *
 * The inputs are drawn from the "fields" list in resources.js.
 * "Save" checks the form in the browser, then saves it to the backend (AdminDataProvider.jsx).
 * If the backend rejects something, its messages appear under the matching fields.
 * After saving, it goes back to the list with a "saved" message.
 */
import { useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { toastAction } from '../utils/toastAction'
import { AlertCircle, ArrowLeft, ImagePlus, Search, Trash2, X } from 'lucide-react'
import { useAdminData } from './AdminDataContext'
import CatalogGate from './CatalogGate'
import ConfirmDialog from './ConfirmDialog'
import DualListInput from './DualListInput'
import { RESOURCES, fromSlug, isLinkField, toSlug } from './resources'

/* ------------------------------------------------------------------ */
/* Page: works out which resource/row we're on, then shows the form.   */
/* ------------------------------------------------------------------ */
export default function ResourceForm() {
  // Wait for the catalog to load before looking for the row being edited.
  return (
    <CatalogGate>
      <ResourceFormPage />
    </CatalogGate>
  )
}

function ResourceFormPage() {
  const { resource: slug, id } = useParams()
  const { data } = useAdminData()
  const key = fromSlug(slug)
  const resource = RESOURCES[key]
  const isNew = id === undefined
  const row = isNew ? null : data[key]?.find((r) => String(r.id) === id)

  // Unknown table, unknown row, or a read-only table (users can't be added/edited here).
  if (!resource || resource.readOnly || (!isNew && !row)) {
    return (
      <div className="admin-empty">
        <p>This page doesn't exist.</p>
        <Link to="/admin" className="admin-btn">
          Back to dashboard
        </Link>
      </div>
    )
  }

  // `key` makes React start a fresh form when you move from one row to another.
  return <FormBody key={`${key}-${id ?? 'new'}`} resourceKey={key} resource={resource} row={row} />
}

/* ------------------------------------------------------------------ */
/* Starting values and validation                                      */
/* ------------------------------------------------------------------ */

/** Values for a new row (empty / defaults) or an existing row (its current data). */
function initialValues(fields, row) {
  const values = {}
  for (const field of fields) {
    if (field.type === 'image') {
      values.image = { file: null, previewUrl: row?.imageUrl ?? null }
    } else if (isLinkField(field)) {
      values[field.name] = row?.[field.name] ?? []
    } else {
      values[field.name] = row?.[field.name] ?? field.defaultValue ?? ''
    }
  }
  return values
}

/** Returns { fieldName: 'error message' } — empty object means the form is valid. */
function validate(fields, values) {
  const errors = {}
  for (const field of fields) {
    const value = values[field.name]

    if (field.type === 'text' || field.type === 'textarea') {
      const text = String(value ?? '').trim()
      if (field.required && !text) errors[field.name] = `${field.label} is required.`
      else if (field.maxLength && text.length > field.maxLength)
        errors[field.name] = `${field.label} must be at most ${field.maxLength} characters.`
    }

    if (field.type === 'number') {
      if (value === '' || value == null) {
        if (field.required) errors[field.name] = `${field.label} is required.`
      } else {
        const number = Number(value)
        if (Number.isNaN(number)) errors[field.name] = `${field.label} must be a number.`
        else if (field.min != null && number < field.min) errors[field.name] = `${field.label} can't be less than ${field.min}.`
        else if (field.max != null && number > field.max) errors[field.name] = `${field.label} can't be more than ${field.max}.`
        else if (field.step === 1 && !Number.isInteger(number)) errors[field.name] = `${field.label} must be a whole number.`
      }
    }

    if (field.type === 'image' && value.file) {
      const allowed = ['image/jpeg', 'image/png', 'image/webp']
      if (!allowed.includes(value.file.type)) errors.image = 'Only JPG, PNG or WebP images.'
      else if (value.file.size > 5 * 1024 * 1024) errors.image = 'The image must be 5 MB or smaller.'
    }
  }
  return errors
}

/** Turn the form values into a row: numbers as numbers, text trimmed, empty optional text → null. */
function toRow(fields, values) {
  const row = {}
  for (const field of fields) {
    const value = values[field.name]
    if (field.type === 'image') {
      continue // the image is uploaded separately (see AdminDataProvider.saveRow)
    } else if (field.type === 'number' || field.type === 'select') {
      row[field.name] = value === '' ? null : Number(value)
    } else if (isLinkField(field)) {
      row[field.name] = value
    } else {
      const text = String(value ?? '').trim()
      row[field.name] = text === '' && !field.required ? null : text
    }
  }
  return row
}

/* ------------------------------------------------------------------ */
/* The form                                                            */
/* ------------------------------------------------------------------ */
function FormBody({ resourceKey, resource, row }) {
  const navigate = useNavigate()
  const location = useLocation()
  const { saveRow, deleteRow } = useAdminData()
  const [values, setValues] = useState(() => initialValues(resource.fields, row))
  const [errors, setErrors] = useState({})
  // Problem not tied to one field. Can arrive from the previous page (see the image case below).
  const [formError, setFormError] = useState(() => location.state?.formError ?? null)
  const [busy, setBusy] = useState(false) // true while saving or deleting
  const [confirmingDelete, setConfirmingDelete] = useState(false)

  const listPath = `/admin/${toSlug(resourceKey)}`

  const setValue = (name, value) => {
    setValues((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: undefined })) // clear the error as you fix it
  }

  const onSubmit = async (event) => {
    event.preventDefault()
    if (busy) return
    setFormError(null)

    // 1) Check in the browser first (instant feedback).
    const found = validate(resource.fields, values)
    setErrors(found)
    if (Object.keys(found).length > 0) return

    // 2) Save to the backend.
    const payload = { id: row?.id, ...toRow(resource.fields, values) }
    setBusy(true)
    const saving = toast.loading(`Saving “${payload.name}”…`)
    try {
      await saveRow(resourceKey, payload, values.image)
      toast.success(`“${payload.name}” was ${row ? 'updated' : 'added'}.`, { id: saving })
      navigate(listPath)
    } catch (error) {
      setBusy(false)
      setErrors(error.fieldErrors ?? {})
      if (error.savedRow) {
        // The product was saved but the image upload failed: keep a box on the page so it isn't missed.
        toast.error('Saved, but the image upload failed.', { id: saving })
        const message = `The ${resource.singular} was saved, but the image wasn't: ${error.fieldErrors?.image ?? error.message}`
        if (row) setFormError(message)
        // A new product now exists: continue on its edit page so saving again doesn't create a duplicate.
        else navigate(`${listPath}/${error.savedRow.id}`, { replace: true, state: { formError: message } })
      } else if (error.fieldErrors && Object.keys(error.fieldErrors).length > 0) {
        // The messages are shown under each field.
        toast.error('Please fix the highlighted fields.', { id: saving })
      } else {
        toast.error(`Couldn't save: ${error.message}`, { id: saving })
      }
    }
  }

  const onDelete = async () => {
    setConfirmingDelete(false)
    setBusy(true)
    const deleted = await toastAction(deleteRow(resourceKey, row.id), {
      loading: `Deleting “${row.name}”…`,
      success: `“${row.name}” was deleted.`,
      error: (error) => `Couldn't delete “${row.name}”: ${error.message}`,
    })
    if (deleted) navigate(listPath)
    else setBusy(false)
  }

  return (
    <>
      <div className="admin-page-header">
        <div>
          <Link to={listPath} className="admin-back">
            <ArrowLeft size={19} /> {resource.title}
          </Link>
          <h1>{row ? `Edit ${resource.singular}` : `Add ${resource.singular}`}</h1>
          {row && (
            <p className="admin-muted">
              ID {row.id} · {row.name}
            </p>
          )}
        </div>
      </div>

      {formError && (
        <div className="admin-alert" role="alert">
          <AlertCircle size={19} /> {formError}
        </div>
      )}

      <form className="admin-card admin-form" onSubmit={onSubmit} noValidate>
        {resource.fields.map((field) => (
          <FormField
            key={field.name}
            field={field}
            value={values[field.name]}
            error={errors[field.name]}
            onChange={(value) => setValue(field.name, value)}
          />
        ))}

        <div className="admin-form-actions">
          <button type="submit" className="admin-btn" disabled={busy}>
            {busy ? 'Saving…' : row ? 'Save changes' : `Add ${resource.singular}`}
          </button>
          <Link to={listPath} className="admin-btn admin-btn-ghost">
            Cancel
          </Link>
          {Object.values(errors).some(Boolean) && (
            <span className="admin-error-summary">Please fix the highlighted fields.</span>
          )}

          {row && (
            <button
              type="button"
              className="admin-btn admin-btn-danger-ghost admin-form-delete"
              disabled={busy}
              onClick={() => setConfirmingDelete(true)}
            >
              <Trash2 size={18} /> Delete
            </button>
          )}
        </div>
      </form>

      {confirmingDelete && (
        <ConfirmDialog
          title={`Delete this ${resource.singular}?`}
          message={`“${row.name}” will be deleted and unlinked from everything it's connected to. This can't be undone.`}
          onConfirm={onDelete}
          onCancel={() => setConfirmingDelete(false)}
        />
      )}
    </>
  )
}

/* ------------------------------------------------------------------ */
/* One field: label + the right input + help text + error              */
/* ------------------------------------------------------------------ */
function FormField({ field, value, error, onChange }) {
  const id = `field-${field.name}`

  let input
  switch (field.type) {
    case 'textarea':
      input = <textarea id={id} rows={4} dir={field.dir} value={value} onChange={(e) => onChange(e.target.value)} />
      break
    case 'number':
      input = (
        <div className="admin-input-suffix">
          <input
            id={id}
            type="number"
            min={field.min}
            max={field.max}
            step={field.step}
            value={value}
            onChange={(e) => onChange(e.target.value)}
          />
          {field.suffix && <span>{field.suffix}</span>}
        </div>
      )
      break
    case 'select':
      input = (
        <select id={id} value={value} onChange={(e) => onChange(e.target.value)}>
          {field.options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      )
      break
    case 'image':
      input = <ImageInput id={id} value={value} onChange={onChange} />
      break
    case 'relation':
      input = <RelationInput field={field} value={value} onChange={onChange} />
      break
    case 'dualList':
      input = <DualListInput value={value} onChange={onChange} />
      break
    default:
      input = (
        <input
          id={id}
          type="text"
          dir={field.dir}
          maxLength={field.maxLength}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      )
  }

  return (
    <div className={`admin-field${error ? ' has-error' : ''}${field.type === 'dualList' ? ' admin-field-wide' : ''}`}>
      <label htmlFor={id} className="admin-label">
        {field.label}
        {field.required && <span className="admin-required"> *</span>}
      </label>
      <div className="admin-field-control">
        {input}
        {/* Relation fields show their help next to the "N selected" count instead */}
        {field.help && field.type !== 'relation' && <p className="admin-help">{field.help}</p>}
        {error && <p className="admin-error">{error}</p>}
      </div>
    </div>
  )
}

/**
 * Image picker with a preview of the chosen (or current) image.
 * Preview mode keeps the picked image as a temporary browser URL;
 * with the backend, the file will be uploaded instead.
 */
function ImageInput({ id, value, onChange }) {
  const choose = (file) => {
    if (!file) return
    onChange({ file, previewUrl: URL.createObjectURL(file) })
  }

  return (
    <div className="admin-image">
      <div className="admin-image-preview">
        {value.previewUrl ? <img src={value.previewUrl} alt="" /> : <ImagePlus size={32} />}
      </div>
      <div className="admin-image-actions">
        <label htmlFor={id} className="admin-btn admin-btn-ghost admin-btn-sm">
          {value.previewUrl ? 'Change image' : 'Choose image'}
        </label>
        <input
          id={id}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          onChange={(e) => choose(e.target.files[0])}
        />
        {value.previewUrl && (
          <button
            type="button"
            className="admin-btn admin-btn-ghost admin-btn-sm"
            onClick={() => onChange({ file: null, previewUrl: null })}
          >
            <X size={16} /> Remove
          </button>
        )}
        {value.file && <span className="admin-muted">{value.file.name}</span>}
      </div>
    </div>
  )
}

/** Checkbox list of rows from another table (e.g. the products in a discount). */
function RelationInput({ field, value, onChange }) {
  const { data } = useAdminData()
  const [search, setSearch] = useState('')
  const options = data[field.resource] ?? []
  const query = search.trim().toLowerCase()
  const visible = options.filter((o) => !query || [o.name, o.arabicName].some((v) => v?.toLowerCase().includes(query)))

  const toggle = (optionId) =>
    onChange(value.includes(optionId) ? value.filter((v) => v !== optionId) : [...value, optionId])

  if (options.length === 0) {
    return (
      <p className="admin-muted">
        No {RESOURCES[field.resource].title.toLowerCase()} yet.{' '}
        <Link to={`/admin/${toSlug(field.resource)}/new`} className="admin-link">
          Add one
        </Link>
      </p>
    )
  }

  return (
    <div className="admin-relation">
      {field.searchable && (
        <div className="admin-search admin-search-sm">
          <Search size={17} />
          <input type="search" placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      )}
      <div className="admin-checklist">
        {visible.map((option) => (
          <label key={option.id} className="admin-check">
            <input type="checkbox" checked={value.includes(option.id)} onChange={() => toggle(option.id)} />
            <span>{option.name}</span>
            {option.arabicName && (
              <span className="admin-muted" dir="rtl">
                {option.arabicName}
              </span>
            )}
          </label>
        ))}
        {visible.length === 0 && <span className="admin-muted">Nothing matches.</span>}
      </div>
      <p className="admin-help">
        {value.length} selected{field.help ? ` · ${field.help}` : ''}
      </p>
    </div>
  )
}
