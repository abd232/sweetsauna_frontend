/*
 * OrdersPage.jsx — /orders : "طلباتي", the shopper's past orders.
 * Needs a signed-in shopper: if not signed in, the sign-in pop-up opens.
 * Each order shows its number, date, items, total and status (set by the admin).
 */
import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Loader2, LogIn, Package } from 'lucide-react'
import { MY_ORDERS_KEY, ORDER_STATUS_AR, getMyOrders } from '../api/customer'
import StatusMessage from '../components/StatusMessage'
import { useCustomer } from '../customer/CustomerContext'
import { displayName, formatPrice } from '../utils/format'
import './SimplePage.css'
import './OrdersPage.css'

const formatDate = (iso) =>
  new Date(iso).toLocaleDateString('ar', { day: 'numeric', month: 'long', year: 'numeric', numberingSystem: 'latn' })

export default function OrdersPage() {
  const { isSignedIn, isLoading: checkingSignIn, requireCustomer } = useCustomer()

  // Not signed in → open the sign-in pop-up once the check is done.
  useEffect(() => {
    if (!checkingSignIn && !isSignedIn) requireCustomer()
  }, [checkingSignIn, isSignedIn, requireCustomer])

  const orders = useQuery({ queryKey: MY_ORDERS_KEY, queryFn: getMyOrders, enabled: isSignedIn })

  if (checkingSignIn || (isSignedIn && orders.isLoading)) {
    return (
      <div className="container simple-page">
        <Loader2 size={36} className="spin" />
      </div>
    )
  }

  if (!isSignedIn) {
    return (
      <div className="container simple-page">
        <Package size={56} strokeWidth={1.4} />
        <h1>طلباتي</h1>
        <p>سجّل دخولك برقم جوالك لعرض طلباتك.</p>
        <button type="button" className="btn btn-primary" onClick={() => requireCustomer()}>
          <LogIn size={18} /> تسجيل الدخول
        </button>
      </div>
    )
  }

  if (orders.isError) {
    return (
      <div className="container orders-page">
        <StatusMessage
          type="error"
          title="تعذر تحميل الطلبات"
          actionLabel="إعادة المحاولة"
          onAction={() => orders.refetch()}
        />
      </div>
    )
  }

  if (orders.data.length === 0) {
    return (
      <div className="container simple-page">
        <Package size={56} strokeWidth={1.4} />
        <h1>طلباتي</h1>
        <p>لا توجد طلبات بعد.</p>
        <Link to="/store" className="btn btn-primary">
          تصفح المتجر
        </Link>
      </div>
    )
  }

  return (
    <div className="container orders-page">
      <h1>طلباتي</h1>

      <ul className="orders-list">
        {orders.data.map((order) => (
          <li key={order.id} className="order-card">
            <div className="order-card-head">
              <div>
                <strong>طلب #{order.id}</strong>
                <span>{formatDate(order.createdAt)}</span>
              </div>
              <span className={`order-status order-status-${order.status}`}>
                {ORDER_STATUS_AR[order.status] ?? order.status}
              </span>
            </div>

            <ul className="order-items">
              {order.items.map((item, index) => (
                <li key={index}>
                  <span>
                    {displayName(item)} <span className="order-qty">× {item.quantity}</span>
                  </span>
                  <span>{formatPrice(item.price * item.quantity)}</span>
                </li>
              ))}
            </ul>

            <div className="order-card-foot">
              <span>الإجمالي</span>
              <strong>{formatPrice(order.total)}</strong>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
