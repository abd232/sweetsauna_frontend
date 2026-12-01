/*
 * StoreFilters.jsx — the filter controls: search, category, price range (₪), tags.
 * The same component is used in the desktop sidebar and in the phone bottom panel.
 *
 * Search and price wait until you stop typing for a moment (debounce)
 * before asking the backend, so we don't send a request on every key press.
 */
import { useEffect, useState } from 'react'
import { Search, X } from 'lucide-react'
import { useCategories, useTags } from '../api/catalog'
import { displayName } from '../utils/format'
import './StoreFilters.css'

const DEBOUNCE_MS = 400

/**
 * A text/number input that keeps what you type locally and only reports it
 * after you pause typing. If the value changes from outside (e.g. "Clear all"),
 * the box updates to match.
 */
function DebouncedInput({ value, onCommit, ...inputProps }) {
  const [draft, setDraft] = useState(value)
  const [lastValue, setLastValue] = useState(value)

  // Outside change → show the new value in the box.
  if (value !== lastValue) {
    setLastValue(value)
    setDraft(value)
  }

  useEffect(() => {
    if (draft === value) return
    const timer = setTimeout(() => onCommit(draft), DEBOUNCE_MS)
    return () => clearTimeout(timer)
  }, [draft, value, onCommit])

  return <input {...inputProps} value={draft} onChange={(e) => setDraft(e.target.value)} />
}

export default function StoreFilters({ filters, updateFilters }) {
  const categories = useCategories()
  const tags = useTags()

  const toggleTag = (tagId) => {
    const id = String(tagId)
    const next = filters.tagIds.includes(id) ? filters.tagIds.filter((t) => t !== id) : [...filters.tagIds, id]
    updateFilters({ tagIds: next })
  }

  return (
    <div className="filters">
      {/* ---------- Search ---------- */}
      <div className="filter-group">
        <label className="filter-label" htmlFor="filter-search">
          البحث
        </label>
        <div className="search-box">
          <Search size={18} className="search-icon" />
          <DebouncedInput
            id="filter-search"
            type="search"
            placeholder="ابحث عن منتج..."
            value={filters.search}
            onCommit={(search) => updateFilters({ search })}
          />
          {filters.search && (
            <button
              type="button"
              className="search-clear"
              onClick={() => updateFilters({ search: '' })}
              aria-label="مسح البحث"
            >
              <X size={16} />
            </button>
          )}
        </div>
      </div>

      {/* ---------- Category ---------- */}
      <div className="filter-group">
        <span className="filter-label">الأصناف</span>
        <div className="chip-list">
          <button
            type="button"
            className={!filters.categoryId ? 'chip active' : 'chip'}
            onClick={() => updateFilters({ categoryId: '' })}
          >
            الكل
          </button>
          {categories.data?.map((category) => (
            <button
              key={category.id}
              type="button"
              className={filters.categoryId === String(category.id) ? 'chip active' : 'chip'}
              onClick={() => updateFilters({ categoryId: category.id })}
            >
              {displayName(category)}
            </button>
          ))}
        </div>
      </div>

      {/* ---------- Price ---------- */}
      <div className="filter-group">
        <span className="filter-label">السعر (₪)</span>
        <div className="price-range">
          <label>
            <span>من</span>
            <DebouncedInput
              type="number"
              inputMode="decimal"
              min="0"
              placeholder="0"
              value={filters.minPrice}
              onCommit={(minPrice) => updateFilters({ minPrice })}
            />
          </label>
          <span className="price-dash">—</span>
          <label>
            <span>إلى</span>
            <DebouncedInput
              type="number"
              inputMode="decimal"
              min="0"
              placeholder="∞"
              value={filters.maxPrice}
              onCommit={(maxPrice) => updateFilters({ maxPrice })}
            />
          </label>
        </div>
      </div>

      {/* ---------- Tags (pick any number) ---------- */}
      {tags.data?.length > 0 && (
        <div className="filter-group">
          <span className="filter-label">الوسوم</span>
          <div className="chip-list">
            {tags.data.map((tag) => {
              const selected = filters.tagIds.includes(String(tag.id))
              return (
                <button
                  key={tag.id}
                  type="button"
                  className={selected ? 'chip active' : 'chip'}
                  aria-pressed={selected}
                  onClick={() => toggleTag(tag.id)}
                >
                  {displayName(tag)}
                </button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
