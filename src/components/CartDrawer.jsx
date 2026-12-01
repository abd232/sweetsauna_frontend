/*
 * CartDrawer.jsx — the cart panel that slides in from the left.
 * Opened by the 🛒 button in the header (or after adding a product).
 * Reads and changes the cart through useCart(); the cart is saved in localStorage.
 */
import { Link } from 'react-router-dom'
import { ShoppingBag, X } from 'lucide-react'
import { useCart } from '../cart/CartContext'
import { useOverlay } from '../hooks/useOverlay'
import { displayName, formatPrice } from '../utils/format'
import QuantityStepper from './QuantityStepper'
import './Drawer.css'
import './CartDrawer.css'

export default function CartDrawer() {
  const { items, count, total, setQuantity, isOpen, closeCart } = useCart()
  useOverlay(isOpen, closeCart)

  if (!isOpen) return null

  return (
    <>
      <div className="backdrop" onClick={closeCart} />
      <aside className="drawer drawer-end" role="dialog" aria-modal="true" aria-label="سلة التسوق">
        <div className="drawer-header">
          <span className="drawer-title">
            سلة التسوق {count > 0 && <span className="cart-count">({count})</span>}
          </span>
          <button type="button" className="icon-btn" onClick={closeCart} aria-label="إغلاق">
            <X size={22} />
          </button>
        </div>

        {items.length === 0 ? (
          /* Empty cart */
          <div className="drawer-body cart-empty">
            <ShoppingBag size={56} strokeWidth={1.4} />
            <p>سلة التسوق فارغة</p>
            <Link to="/store" className="btn btn-primary" onClick={closeCart}>
              تصفح المتجر
            </Link>
          </div>
        ) : (
          <>
            <ul className="drawer-body cart-list">
              {items.map((item) => (
                <li key={item.id} className="cart-item">
                  <div className="cart-item-img">
                    {item.imageUrl && <img src={item.imageUrl} alt="" loading="lazy" />}
                  </div>

                  <div className="cart-item-info">
                    <h3>{displayName(item)}</h3>
                    <span className="cart-item-price">{formatPrice(item.price)}</span>
                    <QuantityStepper
                      size="sm"
                      value={item.quantity}
                      onChange={(quantity) => setQuantity(item.id, quantity)}
                    />
                  </div>

                  {/* Line total = price × quantity */}
                  <strong className="cart-item-total">{formatPrice(item.price * item.quantity)}</strong>
                </li>
              ))}
            </ul>

            <div className="drawer-footer">
              <div className="cart-total">
                <span>الإجمالي</span>
                <strong>{formatPrice(total)}</strong>
              </div>

              {/* Orders aren't in the new backend yet; this gets connected with the orders API. */}
              <button type="button" className="btn btn-dark cart-checkout" disabled>
                تأكيد الطلب
              </button>
              <p className="cart-note">إتمام الطلب سيتوفر قريباً</p>

              <button type="button" className="cart-continue" onClick={closeCart}>
                متابعة التسوق
              </button>
            </div>
          </>
        )}
      </aside>
    </>
  )
}
