/*
 * DualListInput.jsx — two-box product picker (used for a discount's products).
 *
 *   Available products            Selected products
 *   [Category ▾] [Search]         [Search]
 *   ┌───────────────────┐ [Add →] ┌───────────────────┐
 *   │ CAPS (4)  + Add all│        │ CAPS (2) − Remove all│
 *   │ ☐ Blue Nike caps   │[← Rem.]│ ☐ Navy Nike caps     │
 *   └───────────────────┘         └───────────────────┘
 *
 * Ways to move products:
 *   - tick products, then "Add →" / "← Remove"
 *   - double-click a product to move it straight across
 *   - "+ Add all" on a category header adds that whole category
 *   - "Add all »" / "« Remove all" move everything shown
 *
 * Products are grouped by category. A product in two categories shows in both
 * groups; ticking it in one ticks it in the other (it's the same product).
 *
 * value    = array of selected product ids
 * onChange = called with the new array of ids
 */
import { useState } from 'react'
import { ChevronsLeft, ChevronsRight, ChevronLeft, ChevronRight, Search } from 'lucide-react'
import { formatPrice } from '../utils/format'
import { useAdminData } from './AdminDataContext'

const NO_CATEGORY = 'none'

/** Does the product match the search text (English or Arabic name)? */
const matches = (product, query) =>
  !query || [product.name, product.arabicName].some((v) => v?.toLowerCase().includes(query))

/**
 * Split products into category groups: [{ id, title, products }].
 * Products without a category go into a final "No category" group.
 */
function groupByCategory(products, categories) {
  const groups = categories
    .map((category) => ({
      id: String(category.id),
      title: category.name,
      products: products.filter((p) => p.categoryIds?.includes(category.id)),
    }))
    .filter((group) => group.products.length > 0)

  const uncategorized = products.filter((p) => !p.categoryIds?.length)
  if (uncategorized.length > 0) groups.push({ id: NO_CATEGORY, title: 'No category', products: uncategorized })
  return groups
}

export default function DualListInput({ value, onChange }) {
  const { data } = useAdminData()
  const [categoryFilter, setCategoryFilter] = useState('') // '' = all categories (left box only)
  const [leftSearch, setLeftSearch] = useState('')
  const [rightSearch, setRightSearch] = useState('')
  const [leftTicked, setLeftTicked] = useState([]) // product ids ticked in "Available"
  const [rightTicked, setRightTicked] = useState([]) // product ids ticked in "Selected"

  const selectedSet = new Set(value)
  const available = data.products.filter((p) => !selectedSet.has(p.id))
  const selected = data.products.filter((p) => selectedSet.has(p.id))

  // What each box shows after search / category filter.
  const leftQuery = leftSearch.trim().toLowerCase()
  const rightQuery = rightSearch.trim().toLowerCase()
  const leftGroups = groupByCategory(
    available.filter((p) => matches(p, leftQuery)),
    data.categories,
  ).filter((group) => !categoryFilter || group.id === categoryFilter)
  const rightGroups = groupByCategory(
    selected.filter((p) => matches(p, rightQuery)),
    data.categories,
  )

  // Every product id visible in a box (no duplicates), for "Add all" / "Remove all".
  const idsIn = (groups) => [...new Set(groups.flatMap((g) => g.products.map((p) => p.id)))]

  /* ----- moving products ----- */
  const add = (ids) => {
    if (ids.length === 0) return
    onChange([...value, ...ids.filter((id) => !selectedSet.has(id))])
    setLeftTicked((t) => t.filter((id) => !ids.includes(id)))
  }

  const remove = (ids) => {
    if (ids.length === 0) return
    onChange(value.filter((id) => !ids.includes(id)))
    setRightTicked((t) => t.filter((id) => !ids.includes(id)))
  }

  const toggle = (setTicked) => (id) =>
    setTicked((ticked) => (ticked.includes(id) ? ticked.filter((t) => t !== id) : [...ticked, id]))

  return (
    <div className="admin-dual">
      {/* ---------- Left: available ---------- */}
      <ListBox
        title="Available products"
        count={available.length}
        groups={leftGroups}
        ticked={leftTicked}
        onTick={toggle(setLeftTicked)}
        onDoubleClick={(id) => add([id])}
        groupAction={{ label: '+ Add all', run: (group) => add(group.products.map((p) => p.id)) }}
        search={leftSearch}
        onSearch={setLeftSearch}
        emptyText={available.length === 0 ? 'All products are selected.' : 'Nothing matches.'}
        filter={
          <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} aria-label="Category">
            <option value="">All categories</option>
            {data.categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
            <option value={NO_CATEGORY}>No category</option>
          </select>
        }
      />

      {/* ---------- Middle: move buttons ---------- */}
      <div className="admin-dual-buttons">
        <button type="button" className="admin-btn admin-btn-sm" disabled={leftTicked.length === 0} onClick={() => add(leftTicked)}>
          Add <ChevronRight size={16} />
        </button>
        <button
          type="button"
          className="admin-btn admin-btn-sm admin-btn-ghost"
          disabled={leftGroups.length === 0}
          onClick={() => add(idsIn(leftGroups))}
          title="Add every product shown on the left"
        >
          Add all <ChevronsRight size={16} />
        </button>
        <span className="admin-dual-gap" />
        <button
          type="button"
          className="admin-btn admin-btn-sm"
          disabled={rightTicked.length === 0}
          onClick={() => remove(rightTicked)}
        >
          <ChevronLeft size={16} /> Remove
        </button>
        <button
          type="button"
          className="admin-btn admin-btn-sm admin-btn-ghost"
          disabled={rightGroups.length === 0}
          onClick={() => remove(idsIn(rightGroups))}
          title="Remove every product shown on the right"
        >
          <ChevronsLeft size={16} /> Remove all
        </button>
      </div>

      {/* ---------- Right: selected ---------- */}
      <ListBox
        title="Selected products"
        count={selected.length}
        groups={rightGroups}
        ticked={rightTicked}
        onTick={toggle(setRightTicked)}
        onDoubleClick={(id) => remove([id])}
        groupAction={{ label: '− Remove all', run: (group) => remove(group.products.map((p) => p.id)) }}
        search={rightSearch}
        onSearch={setRightSearch}
        emptyText={selected.length === 0 ? 'No products selected yet.' : 'Nothing matches.'}
        selectedSide
      />
    </div>
  )
}

/** One of the two boxes: header (title, filters, search) + grouped, tickable product rows. */
function ListBox({ title, count, groups, ticked, onTick, onDoubleClick, groupAction, search, onSearch, emptyText, filter, selectedSide }) {
  return (
    <div className={selectedSide ? 'admin-dual-box is-selected' : 'admin-dual-box'}>
      <div className="admin-dual-head">
        <strong>
          {title} <span className="admin-dual-count">{count}</span>
        </strong>
        <div className="admin-dual-tools">
          {filter}
          <div className="admin-search admin-search-sm">
            <Search size={15} />
            <input type="search" placeholder="Search..." value={search} onChange={(e) => onSearch(e.target.value)} />
          </div>
        </div>
      </div>

      <div className="admin-dual-list">
        {groups.length === 0 && <p className="admin-dual-empty">{emptyText}</p>}

        {groups.map((group) => (
          <div key={group.id} className="admin-dual-group">
            <div className="admin-dual-group-head">
              <span>
                {group.title} <span className="admin-muted">({group.products.length})</span>
              </span>
              <button type="button" className="admin-dual-group-btn" onClick={() => groupAction.run(group)}>
                {groupAction.label}
              </button>
            </div>

            {group.products.map((product) => (
              <label
                key={product.id}
                className={ticked.includes(product.id) ? 'admin-dual-item is-ticked' : 'admin-dual-item'}
                onDoubleClick={(e) => {
                  e.preventDefault()
                  onDoubleClick(product.id)
                }}
                title="Double-click to move"
              >
                <input type="checkbox" checked={ticked.includes(product.id)} onChange={() => onTick(product.id)} />
                <span className="admin-dual-name">{product.name}</span>
                <span className="admin-muted">{formatPrice(product.price)}</span>
              </label>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
