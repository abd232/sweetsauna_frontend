/*
 * Pagination.jsx — page buttons under the product grid:  ‹  1 … 4 [5] 6 … 12  ›
 * Shows the first and last page, plus up to 1 page on each side of the current one,
 * so it fits on a phone screen.
 */
import { ChevronLeft, ChevronRight } from 'lucide-react'
import './Pagination.css'

/** [1, '…', 4, 5, 6, '…', 12] */
function pageList(current, total) {
  const pages = []
  for (let p = 1; p <= total; p++) {
    if (p === 1 || p === total || Math.abs(p - current) <= 1) {
      pages.push(p)
    } else if (pages[pages.length - 1] !== '…') {
      pages.push('…')
    }
  }
  return pages
}

export default function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null

  return (
    <nav className="pagination" aria-label="الصفحات">
      {/* RTL: "previous" points right */}
      <button
        type="button"
        className="page-btn"
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
        aria-label="الصفحة السابقة"
      >
        <ChevronRight size={18} />
      </button>

      {pageList(page, totalPages).map((p, index) =>
        p === '…' ? (
          <span key={`gap-${index}`} className="page-gap">
            …
          </span>
        ) : (
          <button
            key={p}
            type="button"
            className={p === page ? 'page-btn active' : 'page-btn'}
            aria-current={p === page ? 'page' : undefined}
            onClick={() => onChange(p)}
          >
            {p}
          </button>
        ),
      )}

      <button
        type="button"
        className="page-btn"
        disabled={page >= totalPages}
        onClick={() => onChange(page + 1)}
        aria-label="الصفحة التالية"
      >
        <ChevronLeft size={18} />
      </button>
    </nav>
  )
}
