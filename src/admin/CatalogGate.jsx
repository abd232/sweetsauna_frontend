/*
 * CatalogGate.jsx — shows "Loading…" or an error (with "Try again") while the catalog
 * tables load from the backend, and the page itself once they're ready.
 *
 *   <CatalogGate>…page that needs products/categories/…</CatalogGate>
 */
import { AlertCircle, Loader2 } from 'lucide-react'
import { useAdminData } from './AdminDataContext'

export default function CatalogGate({ children }) {
  const { catalogStatus } = useAdminData()

  if (catalogStatus.isError) {
    return (
      <div className="admin-card admin-state admin-state-error" role="alert">
        <AlertCircle size={32} />
        <h2>Couldn't load the catalog</h2>
        <p className="admin-muted">{catalogStatus.error?.message ?? 'Check that the backend is running.'}</p>
        <button type="button" className="admin-btn" onClick={catalogStatus.retry}>
          Try again
        </button>
      </div>
    )
  }

  if (catalogStatus.isLoading) {
    return (
      <div className="admin-card admin-state">
        <Loader2 size={30} className="admin-spin" />
        <p className="admin-muted">Loading…</p>
      </div>
    )
  }

  return children
}
