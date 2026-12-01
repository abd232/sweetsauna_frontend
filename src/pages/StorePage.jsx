/*
 * StorePage.jsx — /store : all products with filters, sorting and pages.
 *
 *   Phone                         Desktop
 *   ┌──────────────────────┐      ┌──────────┬──────────────────────┐
 *   │ [⚙ فلترة (2)] [sort] │      │ Filters  │ 24 منتج       [sort] │
 *   │ chips ✕              │      │          │ chips ✕              │
 *   │ ┌────┐ ┌────┐        │      │          │ ┌──┐ ┌──┐ ┌──┐       │
 *   │ └────┘ └────┘  ...   │      │          │ └──┘ └──┘ └──┘ ...   │
 *   └──────────────────────┘      └──────────┴──────────────────────┘
 *
 * On phones the filters open in a panel that slides up from the bottom.
 */
import { useCallback, useState } from 'react'
import { SlidersHorizontal, X } from 'lucide-react'
import { useCategories, useProducts, useTags } from '../api/catalog'
import Pagination from '../components/Pagination'
import ProductCard, { ProductCardSkeleton } from '../components/ProductCard'
import StatusMessage from '../components/StatusMessage'
import StoreFilters from '../components/StoreFilters'
import { useOverlay } from '../hooks/useOverlay'
import { SORT_OPTIONS, useStoreFilters } from '../hooks/useStoreFilters'
import { displayName, formatPrice } from '../utils/format'
import './StorePage.css'

export default function StorePage() {
  const { filters, updateFilters, clearFilters, activeCount } = useStoreFilters()
  const products = useProducts(filters)
  const [sheetOpen, setSheetOpen] = useState(false)
  const closeSheet = useCallback(() => setSheetOpen(false), [])
  useOverlay(sheetOpen, closeSheet)

  const goToPage = (page) => {
    updateFilters({ page })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const totalCount = products.data?.totalCount ?? 0

  return (
    <div className="container store">
      <div className="store-heading">
        <h1>المتجر</h1>
        {products.data && <span className="store-count">{totalCount} منتج</span>}
      </div>

      <div className="store-layout">
        {/* Desktop sidebar */}
        <aside className="store-sidebar">
          <StoreFilters filters={filters} updateFilters={updateFilters} />
        </aside>

        <div className="store-main">
          {/* Toolbar: filter button (phone) + sort */}
          <div className="store-toolbar">
            <button type="button" className="btn btn-outline store-filter-btn" onClick={() => setSheetOpen(true)}>
              <SlidersHorizontal size={18} />
              فلترة
              {activeCount > 0 && <span className="filter-count">{activeCount}</span>}
            </button>

            <label className="store-sort">
              <span>ترتيب حسب</span>
              <select value={filters.sort} onChange={(e) => updateFilters({ sort: e.target.value })}>
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <ActiveFilterChips filters={filters} updateFilters={updateFilters} clearFilters={clearFilters} />

          {/* Results */}
          {products.isError ? (
            <StatusMessage
              type="error"
              title="تعذر تحميل المنتجات"
              text="تأكد من تشغيل الخادم ثم حاول مرة أخرى."
              actionLabel="إعادة المحاولة"
              onAction={() => products.refetch()}
            />
          ) : products.isLoading ? (
            <div className="product-grid">
              {Array.from({ length: 6 }, (_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          ) : totalCount === 0 ? (
            <StatusMessage
              title="لا توجد منتجات مطابقة"
              text="جرّب تغيير الفلاتر أو البحث بكلمة أخرى."
              actionLabel={activeCount > 0 ? 'مسح الفلاتر' : undefined}
              onAction={clearFilters}
            />
          ) : (
            <>
              {/* Fades slightly while the next page/filter result loads */}
              <div className={products.isPlaceholderData ? 'product-grid is-updating' : 'product-grid'}>
                {products.data.items.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
              <Pagination page={products.data.page} totalPages={products.data.totalPages} onChange={goToPage} />
            </>
          )}
        </div>
      </div>

      {/* Phone filter panel (slides up from the bottom) */}
      {sheetOpen && (
        <div className="filter-sheet-wrap">
          <div className="backdrop" onClick={closeSheet} />
          <div className="filter-sheet" role="dialog" aria-modal="true" aria-label="فلترة النتائج">
            <div className="filter-sheet-header">
              <h2>فلترة النتائج</h2>
              <button type="button" className="icon-btn" onClick={closeSheet} aria-label="إغلاق">
                <X size={22} />
              </button>
            </div>
            <div className="filter-sheet-body">
              <StoreFilters filters={filters} updateFilters={updateFilters} />
            </div>
            <div className="filter-sheet-footer">
              {activeCount > 0 && (
                <button type="button" className="btn" onClick={clearFilters}>
                  مسح الكل
                </button>
              )}
              <button type="button" className="btn btn-dark" onClick={closeSheet}>
                عرض {totalCount} منتج
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

/** Small removable chips showing the filters that are on: [ حزام ✕ ] [ 50 ₪ - 200 ₪ ✕ ] */
function ActiveFilterChips({ filters, updateFilters, clearFilters }) {
  const categories = useCategories()
  const tags = useTags()
  const chips = []

  if (filters.search) {
    chips.push({ key: 'search', label: `"${filters.search}"`, remove: { search: '' } })
  }
  if (filters.categoryId) {
    const category = categories.data?.find((c) => String(c.id) === filters.categoryId)
    if (category) chips.push({ key: 'category', label: displayName(category), remove: { categoryId: '' } })
  }
  if (filters.minPrice || filters.maxPrice) {
    const from = filters.minPrice ? formatPrice(filters.minPrice) : formatPrice(0)
    const to = filters.maxPrice ? formatPrice(filters.maxPrice) : '∞'
    chips.push({ key: 'price', label: `${from} - ${to}`, remove: { minPrice: '', maxPrice: '' } })
  }
  for (const tagId of filters.tagIds) {
    const tag = tags.data?.find((t) => String(t.id) === tagId)
    if (tag) {
      chips.push({
        key: `tag-${tagId}`,
        label: displayName(tag),
        remove: { tagIds: filters.tagIds.filter((t) => t !== tagId) },
      })
    }
  }

  if (chips.length === 0) return null

  return (
    <div className="active-filters">
      {chips.map((chip) => (
        <button key={chip.key} type="button" className="active-chip" onClick={() => updateFilters(chip.remove)}>
          {chip.label}
          <X size={14} />
        </button>
      ))}
      <button type="button" className="clear-all" onClick={clearFilters}>
        مسح الكل
      </button>
    </div>
  )
}
