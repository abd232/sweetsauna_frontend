/*
 * ResourceList.jsx — /admin/:resource : the table of rows for one resource
 * (e.g. /admin/products), with search, an "Add" button, and Edit / Delete on each row.
 *
 * Read-only tables (users) show the rows only: no Add, Edit or Delete.
 * "Blockable" tables (users) get Block / Unblock buttons (blocking bans the phone number
 * from registering), plus a list of blocked phone numbers under the table.
 * The columns come from resources.js; the rows from useAdminData().
 */
import { useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { AlertCircle, Ban, CheckCircle2, Pencil, Plus, Search, ShieldCheck, Trash2 } from 'lucide-react'
import { formatPrice } from '../utils/format'
import { useAdminData } from './AdminDataContext'
import CatalogGate from './CatalogGate'
import ConfirmDialog from './ConfirmDialog'
import { formatDate } from './orderUtils'
import { RESOURCES, fromSlug } from './resources'

/** How a cell value is displayed, based on the column's "format". */
function formatCell(value, format) {
  if (format === 'blocked') {
    return value ? (
      <span className="admin-badge admin-badge-red">Blocked</span>
    ) : (
      <span className="admin-badge admin-badge-green">Active</span>
    )
  }
  if (format === 'bool') {
    return value ? <span className="admin-badge admin-badge-green">Yes</span> : <span className="admin-badge">No</span>
  }
  if (value == null || value === '') return <span className="admin-muted">—</span>
  if (format === 'price') return formatPrice(value)
  if (format === 'percent') return `${value}%`
  if (format === 'count') return Array.isArray(value) ? value.length : 0
  return value
}

export default function ResourceList() {
  const { resource: slug } = useParams()
  const location = useLocation()
  const key = fromSlug(slug)
  const resource = RESOURCES[key]
  const { data, deleteRow, blockUser, unblockPhone } = useAdminData()
  const [search, setSearch] = useState('')
  const [toDelete, setToDelete] = useState(null) // the row waiting for "are you sure?"
  const [toBlock, setToBlock] = useState(null) // the user waiting for "are you sure?"
  const [localMessage, setLocalMessage] = useState(null) // e.g. 'X was deleted' or 'X was blocked'
  const [errorMessage, setErrorMessage] = useState(null) // e.g. delete failed

  // Clear the search box and messages when switching to another table in the sidebar.
  const [currentSlug, setCurrentSlug] = useState(slug)
  if (slug !== currentSlug) {
    setCurrentSlug(slug)
    setSearch('')
    setLocalMessage(null)
    setErrorMessage(null)
  }

  if (!resource) {
    return (
      <div className="admin-empty">
        <p>This page doesn't exist.</p>
        <Link to="/admin" className="admin-btn">
          Back to dashboard
        </Link>
      </div>
    )
  }

  const editable = !resource.readOnly
  const hasActions = editable || resource.blockable

  // Search across the text columns.
  const query = search.trim().toLowerCase()
  const rows = data[key].filter(
    (row) =>
      !query ||
      resource.columns.some((column) => typeof row[column.name] === 'string' && row[column.name].toLowerCase().includes(query)),
  )

  // Message passed from the form after saving (see ResourceForm.jsx), or after deleting here.
  const message = localMessage ?? location.state?.flash

  const confirmDelete = async () => {
    const row = toDelete
    setToDelete(null)
    setErrorMessage(null)
    try {
      await deleteRow(key, row.id)
      setLocalMessage(`“${row.name}” was deleted.`)
    } catch (error) {
      setLocalMessage(null)
      setErrorMessage(`Couldn't delete “${row.name}”: ${error.message}`)
    }
  }

  const unblock = async (phoneNumber, name) => {
    setErrorMessage(null)
    try {
      await unblockPhone(phoneNumber)
      setLocalMessage(`${name ? `“${name}” was unblocked. ` : ''}${phoneNumber} can sign in again.`)
    } catch (error) {
      setLocalMessage(null)
      setErrorMessage(`Couldn't unblock ${phoneNumber}: ${error.message}`)
    }
  }

  const confirmBlock = async () => {
    const user = toBlock
    setToBlock(null)
    setErrorMessage(null)
    try {
      await blockUser(user.id)
      setLocalMessage(`“${user.name}” was blocked and signed out. ${user.phoneNumber} can't sign in or register.`)
    } catch (error) {
      setLocalMessage(null)
      setErrorMessage(`Couldn't block “${user.name}”: ${error.message}`)
    }
  }

  return (
    <>
      <div className="admin-page-header">
        <div>
          <h1>{resource.title}</h1>
          <p className="admin-muted">{resource.description}</p>
        </div>
        {editable && (
          <Link to="new" className="admin-btn">
            <Plus size={19} /> Add {resource.singular}
          </Link>
        )}
      </div>

      {errorMessage && (
        <div className="admin-alert" role="alert">
          <AlertCircle size={19} /> {errorMessage}
        </div>
      )}

      {message && !errorMessage && (
        <div className="admin-flash">
          <CheckCircle2 size={19} /> {message}
        </div>
      )}

      {/* Tables come from the backend: show loading / error until they're ready */}
      <CatalogGate>
      <section className="admin-card">
        <div className="admin-toolbar">
          <div className="admin-search">
            <Search size={19} />
            <input
              type="search"
              placeholder={`Search ${resource.title.toLowerCase()}...`}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <span className="admin-muted">
            {rows.length} {rows.length === 1 ? resource.singular : resource.title.toLowerCase()}
          </span>
        </div>

        {rows.length === 0 ? (
          <div className="admin-empty">
            <p>{query ? 'Nothing matches your search.' : `No ${resource.title.toLowerCase()} yet.`}</p>
            {!query && editable && (
              <Link to="new" className="admin-btn">
                <Plus size={19} /> Add the first {resource.singular}
              </Link>
            )}
          </div>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th className="num">ID</th>
                {resource.columns.map((column) => (
                  <th key={column.name}>{column.label}</th>
                ))}
                {hasActions && <th className="actions-head">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className={row.isBlocked ? 'is-blocked' : undefined}>
                  <td className="num admin-muted">{row.id}</td>
                  {resource.columns.map((column, index) => (
                    <td key={column.name}>
                      {/* The first column links to the edit form */}
                      {index === 0 && editable ? (
                        <Link to={String(row.id)} className="admin-link">
                          {formatCell(row[column.name], column.format)}
                        </Link>
                      ) : (
                        formatCell(row[column.name], column.format)
                      )}
                    </td>
                  ))}
                  {resource.blockable && (
                    <td>
                      <div className="actions">
                        {row.isBlocked ? (
                          <button
                            type="button"
                            className="admin-btn admin-btn-sm admin-btn-ghost"
                            onClick={() => unblock(row.phoneNumber, row.name)}
                          >
                            <ShieldCheck size={16} /> Unblock
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="admin-btn admin-btn-sm admin-btn-danger-ghost"
                            onClick={() => setToBlock(row)}
                          >
                            <Ban size={16} /> Block
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                  {editable && (
                    <td>
                      <div className="actions">
                        <Link to={String(row.id)} className="admin-btn admin-btn-sm admin-btn-ghost">
                          <Pencil size={16} /> Edit
                        </Link>
                        <button
                          type="button"
                          className="admin-btn admin-btn-sm admin-btn-danger-ghost"
                          onClick={() => setToDelete(row)}
                        >
                          <Trash2 size={16} /> Delete
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      </CatalogGate>

      {resource.blockable && (
        <BlockedPhones list={data.blockedPhoneNumbers} onUnblock={(entry) => unblock(entry.phoneNumber, entry.userName)} />
      )}

      {toBlock && (
        <ConfirmDialog
          title="Block this user?"
          message={`“${toBlock.name}” will be signed out on all their devices, and ${toBlock.phoneNumber} won't be able to sign in or register. You can unblock them later.`}
          confirmLabel="Block user"
          onConfirm={confirmBlock}
          onCancel={() => setToBlock(null)}
        />
      )}

      {toDelete && (
        <ConfirmDialog
          title={`Delete this ${resource.singular}?`}
          message={`“${toDelete.name}” will be deleted and unlinked from everything it's connected to. This can't be undone.`}
          onConfirm={confirmDelete}
          onCancel={() => setToDelete(null)}
        />
      )}
    </>
  )
}

/** Phone numbers banned from registering (shown under the users table). */
function BlockedPhones({ list, onUnblock }) {
  return (
    <section className="admin-card">
      <h2 className="admin-card-title">
        <Ban size={19} /> Blocked phone numbers
      </h2>
      {list.length === 0 ? (
        <p className="admin-muted">No phone numbers are blocked.</p>
      ) : (
        <table className="admin-table">
          <thead>
            <tr>
              <th>Phone number</th>
              <th>Blocked user</th>
              <th>Blocked on</th>
              <th className="actions-head">Actions</th>
            </tr>
          </thead>
          <tbody>
            {list.map((entry) => (
              <tr key={entry.phoneNumber}>
                <td>
                  <strong>{entry.phoneNumber}</strong>
                </td>
                <td>{entry.userName}</td>
                <td className="admin-muted">{formatDate(entry.blockedAt)}</td>
                <td>
                  <div className="actions">
                    <button type="button" className="admin-btn admin-btn-sm admin-btn-ghost" onClick={() => onUnblock(entry)}>
                      <ShieldCheck size={16} /> Unblock
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  )
}
