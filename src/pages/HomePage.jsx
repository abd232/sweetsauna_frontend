/*
 * HomePage.jsx — / : hero banners, then one product row per "special menu"
 * (the menus and their order come from the backend, by priority).
 */
import { useSpecialMenus } from '../api/catalog'
import HeroSlider from '../components/HeroSlider'
import { ProductCardSkeleton } from '../components/ProductCard'
import ProductRow from '../components/ProductRow'
import StatusMessage from '../components/StatusMessage'
import { displayName } from '../utils/format'
import '../components/ProductRow.css'

export default function HomePage() {
  const menus = useSpecialMenus()

  return (
    <>
      <HeroSlider />

      {menus.isLoading && <LoadingRow />}

      {menus.isError && (
        <div className="container" style={{ marginTop: 'var(--space-8)' }}>
          <StatusMessage
            type="error"
            title="تعذر تحميل المنتجات"
            text="تأكد من تشغيل الخادم ثم حاول مرة أخرى."
            actionLabel="إعادة المحاولة"
            onAction={() => menus.refetch()}
          />
        </div>
      )}

      {menus.data
        ?.filter((menu) => menu.products.length > 0) // skip empty menus
        .map((menu) => (
          <ProductRow key={menu.id} title={displayName(menu)} products={menu.products} />
        ))}
    </>
  )
}

/** Placeholder row while the menus load. */
function LoadingRow() {
  return (
    <section className="product-row container" aria-hidden="true">
      <div className="product-row-header">
        <div className="skeleton" style={{ height: 28, width: 160 }} />
      </div>
      <div className="product-row-track">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="product-row-item">
            <ProductCardSkeleton />
          </div>
        ))}
      </div>
    </section>
  )
}
