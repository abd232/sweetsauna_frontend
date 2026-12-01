/*
 * AdminDashboard.jsx — /admin : the starting page, like Django's admin index.
 * One table per section (Catalog, Customers) with row counts and quick links.
 * Users and orders have no "Add" button: shoppers create those.
 */
import { Link } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { useAdminData } from './AdminDataContext'
import { CATALOG_KEYS, ORDERS_INFO, RESOURCES, SECTIONS, titleOf, toSlug } from './resources'

export default function AdminDashboard() {
  const { data, catalogStatus } = useAdminData()

  // Row count; catalog tables show "…" while loading and "—" if the backend can't be reached.
  const countOf = (key) => {
    if (CATALOG_KEYS.includes(key)) {
      if (catalogStatus.isLoading) return '…'
      if (catalogStatus.isError) return '—'
    }
    return data[key].length
  }

  return (
    <>
      <div className="admin-page-header">
        <div>
          <h1>Dashboard</h1>
          <p className="admin-muted">Manage the store catalog, customers and orders.</p>
        </div>
      </div>

      {catalogStatus.isError && (
        <div className="admin-alert" role="alert">
          Couldn't reach the backend: {catalogStatus.error?.message}{' '}
          <button type="button" className="admin-link" onClick={catalogStatus.retry}>
            Try again
          </button>
        </div>
      )}

      {SECTIONS.map((section) => (
        <section key={section.title} className="admin-card">
          <h2 className="admin-card-title">{section.title}</h2>
          <table className="admin-table">
            <tbody>
              {section.keys.map((key) => {
                const slug = toSlug(key)
                const canAdd = key !== 'orders' && !RESOURCES[key].readOnly
                const description = key === 'orders' ? ORDERS_INFO.description : RESOURCES[key].description
                return (
                  <tr key={key}>
                    <td className="admin-dash-name">
                      <Link to={`/admin/${slug}`} className="admin-link">
                        {titleOf(key)}
                      </Link>
                    </td>
                    <td className="admin-muted">{description}</td>
                    <td className="num">{countOf(key)}</td>
                    <td>
                      <div className="actions">
                      {canAdd && (
                        <Link to={`/admin/${slug}/new`} className="admin-btn admin-btn-sm">
                          <Plus size={17} /> Add
                        </Link>
                      )}
                      <Link to={`/admin/${slug}`} className="admin-btn admin-btn-sm admin-btn-ghost">
                        View all
                      </Link>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </section>
      ))}
    </>
  )
}
