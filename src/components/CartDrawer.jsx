/*
 * CartDrawer.jsx — the cart panel that slides in from the left.
 * Opened by the 🛒 button in the header (sign-in first if needed).
 * The cart is saved on the server; "تأكيد الطلب" places the order:
 *   the server re-checks the items and prices, saves the order and empties the cart,
 *   then this panel shows "order received" with the order number.
 */
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { CircleCheck, Loader2, MapPin, ShoppingBag, X } from 'lucide-react'
import { MY_ORDERS_KEY, placeOrder } from '../api/customer'
import { useCart } from '../cart/CartContext'
import { useCustomer } from '../customer/CustomerContext'
import { useOverlay } from '../hooks/useOverlay'
import { displayName, formatPrice } from '../utils/format'
import QuantityStepper from './QuantityStepper'
import './Drawer.css'
import './CartDrawer.css'

export default function CartDrawer() {
  const { items, count, total, setQuantity, isOpen, closeCart, clearCart, isLoading, isSaving, error } = useCart()
  const { customer } = useCustomer()
  const queryClient = useQueryClient()
  const [placing, setPlacing] = useState(false)
  const [orderError, setOrderError] = useState(null)
  const [placedOrder, setPlacedOrder] = useState(null) // the order just placed → success screen

  const close = () => {
    setPlacedOrder(null)
    setOrderError(null)
    closeCart()
  }
  useOverlay(isOpen, close)

  if (!isOpen) return null

  const confirmOrder = async () => {
    setPlacing(true)
    setOrderError(null)
    try {
      const order = await placeOrder()
      clearCart()
      queryClient.invalidateQueries({ queryKey: MY_ORDERS_KEY })
      setPlacedOrder(order)
    } catch (err) {
      setOrderError(err.message)
    } finally {
      setPlacing(false)
    }
  }

  return (
    <>
      <div className="backdrop" onClick={close} />
      <aside className="drawer drawer-end" role="dialog" aria-modal="true" aria-label="سلة التسوق">
        <div className="drawer-header">
          <span className="drawer-title">
            سلة التسوق {count > 0 && <span className="cart-count">({count})</span>}
          </span>
          <button type="button" className="icon-btn" onClick={close} aria-label="إغلاق">
            <X size={22} />
          </button>
        </div>

        {placedOrder ? (
          /* Order placed */
          <div className="drawer-body cart-empty cart-success">
            <CircleCheck size={64} strokeWidth={1.4} />
            <h3>تم استلام طلبك!</h3>
            <p>
              رقم الطلب <strong>#{placedOrder.id}</strong> — المجموع {formatPrice(placedOrder.total)}
            </p>
            <p>سنتواصل معك على رقمك لتأكيد التوصيل.</p>
            <Link to="/orders" className="btn btn-primary" onClick={close}>
              عرض طلباتي
            </Link>
            <button type="button" className="cart-continue" onClick={close}>
              متابعة التسوق
            </button>
          </div>
        ) : isLoading ? (
          <div className="drawer-body cart-empty">
            <Loader2 size={36} className="spin" />
          </div>
        ) : items.length === 0 ? (
          /* Empty cart */
          <div className="drawer-body cart-empty">
            <ShoppingBag size={56} strokeWidth={1.4} />
            <p>سلة التسوق فارغة</p>
            <Link to="/store" className="btn btn-primary" onClick={close}>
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
                    <span className="cart-item-price">
                      {formatPrice(item.price)}
                      {item.originalPrice > item.price && <s> {formatPrice(item.originalPrice)}</s>}
                    </span>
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
              {customer && (
                <div className="cart-delivery">
                  <MapPin size={18} />
                  <div>
                    <strong>{customer.name}</strong>
                    <span>{customer.address}</span>
                  </div>
                </div>
              )}

              <div className="cart-total">
                <span>الإجمالي</span>
                <strong>{formatPrice(total)}</strong>
              </div>

              {(orderError || error) && <p className="cart-error">{orderError || error}</p>}

              <button
                type="button"
                className="btn btn-dark cart-checkout"
                onClick={confirmOrder}
                disabled={placing || isSaving}
              >
                {placing ? <Loader2 size={20} className="spin" /> : 'تأكيد الطلب'}
              </button>

              <button type="button" className="cart-continue" onClick={close}>
                متابعة التسوق
              </button>
            </div>
          </>
        )}
      </aside>
    </>
  )
}
