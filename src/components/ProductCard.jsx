/*
 * ProductCard.jsx — one product tile, used on the Home and Store pages.
 *
 *   ┌─────────────┐
 *   │  -20%       │  ← discount badge (only when the product has a discount)
 *   │   [image]   │
 *   ├─────────────┤
 *   │ Product name│  ← max 2 lines
 *   │ 80 ₪  100 ₪ │  ← price (+ old price crossed out when discounted)
 *   │ [ Add  🛒 ] │  ← becomes  [ − 2 + ]  once it's in the cart
 *   └─────────────┘
 *
 * product: { id, name, arabicName, price, imageUrl }
 * Discount support is ready: if the backend later adds
 *   discountPercentage (e.g. 20) and discountedPrice (e.g. 80)
 * to the product, the badge and old price appear automatically.
 */
import { ImageOff, ShoppingBag } from 'lucide-react'
import { useCart } from '../cart/CartContext'
import { displayName, formatPrice } from '../utils/format'
import QuantityStepper from './QuantityStepper'
import './ProductCard.css'

export default function ProductCard({ product }) {
  const { items, addItem, setQuantity } = useCart()
  const inCart = items.find((item) => item.id === product.id)

  const hasDiscount = product.discountPercentage > 0 && product.discountedPrice != null
  // The price the customer actually pays (also what goes into the cart).
  const finalPrice = hasDiscount ? product.discountedPrice : product.price
  const name = displayName(product)

  return (
    <article className="product-card">
      <div className="product-card-image">
        {product.imageUrl ? (
          <img src={product.imageUrl} alt={name} loading="lazy" />
        ) : (
          <ImageOff className="product-card-noimg" size={36} strokeWidth={1.4} aria-hidden="true" />
        )}

        {hasDiscount && <span className="discount-badge">-{product.discountPercentage}%</span>}
      </div>

      <div className="product-card-body">
        <h3 className="product-card-title" title={name}>
          {name}
        </h3>

        <div className="product-card-price">
          <span className={hasDiscount ? 'price-now discounted' : 'price-now'}>{formatPrice(finalPrice)}</span>
          {hasDiscount && <s className="price-old">{formatPrice(product.price)}</s>}
        </div>

        <div className="product-card-action">
          {inCart ? (
            <QuantityStepper value={inCart.quantity} onChange={(quantity) => setQuantity(product.id, quantity)} />
          ) : (
            <button
              type="button"
              className="btn btn-primary product-card-add"
              onClick={() => addItem({ ...product, price: finalPrice })}
            >
              <ShoppingBag size={18} />
              أضف إلى السلة
            </button>
          )}
        </div>
      </div>
    </article>
  )
}

/** Gray placeholder card shown while products are loading. */
export function ProductCardSkeleton() {
  return (
    <div className="product-card" aria-hidden="true">
      <div className="product-card-image skeleton" />
      <div className="product-card-body">
        <div className="skeleton" style={{ height: 16, width: '80%' }} />
        <div className="skeleton" style={{ height: 16, width: '40%' }} />
        <div className="skeleton" style={{ height: 44, borderRadius: 999, marginTop: 'auto' }} />
      </div>
    </div>
  )
}
