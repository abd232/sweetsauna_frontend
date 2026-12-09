/*
 * CartDrawer.jsx — the cart panel that slides in from the left.
 * Opened by the 🛒 button in the header (sign-in first if needed).
 * Above the total: the delivery address dropdown (saved addresses, main one first, "+ عنوان جديد").
 * The cart is saved on the server; "تأكيد الطلب" places the order to the chosen address:
 *   the server re-checks the items and prices, saves the order and empties the cart,
 *   then this panel shows "order received" with the order number.
 */
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { CircleCheck, Loader2, MapPin, ShoppingBag, X } from 'lucide-react'
import { CART_KEY, MY_ORDERS_KEY, placeOrder } from '../api/customer'
import { useCart } from '../cart/CartContext'
import AddressForm from '../customer/AddressForm'
import { useCustomer } from '../customer/CustomerContext'
import { useAddresses } from '../customer/useAddresses'
import { useOverlay } from '../hooks/useOverlay'
import { displayName, formatPrice } from '../utils/format'
import QuantityStepper from './QuantityStepper'
import './Drawer.css'
import './CartDrawer.css'

const NEW_ADDRESS = 'new' // the "+ عنوان جديد" option in the address dropdown

export default function CartDrawer() {
  const { items, count, total, setQuantity, isOpen, closeCart, clearCart, isLoading, isSaving } = useCart()
  const { customer } = useCustomer()
  const queryClient = useQueryClient()
  const [placing, setPlacing] = useState(false)
  const [placedOrder, setPlacedOrder] = useState(null) // the order just placed → success screen

  // Delivery address: the one picked in the dropdown, else the main one. "+ عنوان جديد" opens a small form.
  const { addresses, isLoading: addressesLoading, add } = useAddresses()
  const [addressId, setAddressId] = useState(null)
  const [addingAddress, setAddingAddress] = useState(false)
  const chosenAddressId =
    addresses.find((a) => a.id === addressId)?.id ?? addresses.find((a) => a.isDefault)?.id ?? addresses[0]?.id ?? null
  const showAddressForm = addingAddress || addresses.length === 0 // no saved address → ask for one
  const overStock = items.some((item) => item.quantity > item.stock) // fix these lines before ordering

  const close = () => {
    setPlacedOrder(null)
    setAddingAddress(false)
    closeCart()
  }
  useOverlay(isOpen, close)

  if (!isOpen) return null

  const confirmOrder = async () => {
    setPlacing(true)
    try {
      const order = await placeOrder(chosenAddressId)
      clearCart()
      queryClient.invalidateQueries({ queryKey: MY_ORDERS_KEY })
      // Stock went down: refresh the product cards (store + home).
      queryClient.invalidateQueries({ queryKey: ['products'] })
      queryClient.invalidateQueries({ queryKey: ['special-menus'] })
      setPlacedOrder(order)
      toast.success(`تم تأكيد طلبك #${order.id}`)
    } catch (err) {
      toast.error(err.message)
      // Not enough stock (409): reload the cart so the lines show what's left.
      if (err.status === 409) queryClient.invalidateQueries({ queryKey: CART_KEY })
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
                      max={item.stock}
                      onChange={(quantity) => setQuantity(item.id, quantity)}
                    />
                    {/* Stock dropped after it was added (someone else bought it) */}
                    {item.quantity > item.stock && (
                      <span className="cart-item-stock">
                        {item.stock > 0 ? `متوفر ${item.stock} فقط — قلّل الكمية` : 'نفدت الكمية — احذفه من السلة'}
                      </span>
                    )}
                  </div>

                  {/* Line total = price × quantity */}
                  <strong className="cart-item-total">{formatPrice(item.price * item.quantity)}</strong>
                </li>
              ))}
            </ul>

            <div className="drawer-footer">
              {customer && (
                <div className="cart-delivery">
                  <div className="cart-delivery-head">
                    <MapPin size={18} />
                    <strong>التوصيل إلى {customer.name}</strong>
                  </div>

                  {addressesLoading ? (
                    <Loader2 size={20} className="spin" />
                  ) : showAddressForm ? (
                    <>
                      {addresses.length === 0 && <span>أضف عنوان التوصيل لإكمال الطلب.</span>}
                      <AddressForm
                        submitLabel="حفظ واستخدام هذا العنوان"
                        onSave={async (values) => {
                          const created = await add(values)
                          setAddressId(created.id)
                          setAddingAddress(false)
                        }}
                        onCancel={addresses.length > 0 ? () => setAddingAddress(false) : undefined}
                      />
                    </>
                  ) : (
                    <>
                      <label className="visually-hidden" htmlFor="cart-address">
                        عنوان التوصيل
                      </label>
                      <select
                        id="cart-address"
                        className="cart-address-select"
                        value={chosenAddressId ?? ''}
                        onChange={(e) =>
                          e.target.value === NEW_ADDRESS ? setAddingAddress(true) : setAddressId(Number(e.target.value))
                        }
                      >
                        {addresses.map((a) => (
                          <option key={a.id} value={a.id}>
                            {a.label} — {a.text}
                            {a.isDefault ? ' (الرئيسي)' : ''}
                          </option>
                        ))}
                        <option value={NEW_ADDRESS}>+ عنوان جديد</option>
                      </select>
                    </>
                  )}
                </div>
              )}

              <div className="cart-total">
                <span>الإجمالي</span>
                <strong>{formatPrice(total)}</strong>
              </div>

              <button
                type="button"
                className="btn btn-dark cart-checkout"
                onClick={confirmOrder}
                disabled={placing || isSaving || !chosenAddressId || showAddressForm || overStock}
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
