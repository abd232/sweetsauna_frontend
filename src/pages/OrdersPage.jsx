/*
 * OrdersPage.jsx — /orders : "طلباتي", the shopper's past orders.
 * Needs a signed-in shopper: if not signed in, the sign-in pop-up opens.
 * A table like the admin's: status tabs with counts, search (order # or product), sort,
 * and a colored progress bar per order (status set by the admin). Click a row to see its items.
 * On phones each row stacks into a compact block (see OrdersPage.css).
 */
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ChevronDown, Loader2, LogIn, Package, Search } from 'lucide-react'
import { MY_ORDERS_KEY, ORDER_STATUS_AR, getMyOrders } from '../api/customer'
import OrderProgress from '../components/OrderProgress'
import StatusMessage from '../components/StatusMessage'
import { useCustomer } from '../customer/CustomerContext'
import { displayName, formatPrice } from '../utils/format'
import { countByStatus, filterOrders, itemCount } from '../utils/orders'
import './SimplePage.css'
import './OrdersPage.css'

const STATUS_ORDER = ['pending', 'shipping', 'delivered', 'cancelled']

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

  return <OrdersTable allOrders={orders.data} />
}

/** The orders table: status tabs, search, sort, and rows that open to show their items. */
function OrdersTable({ allOrders }) {
  const [status, setStatus] = useState('') // '' = all
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('newest')
  const [openId, setOpenId] = useState(null) // the order whose items are shown

  const orders = filterOrders(allOrders, { status, search, sort }, (order) =>
    [order.id, ...order.items.flatMap((item) => [item.name, item.arabicName])].join(' '),
  )
  const counts = countByStatus(allOrders)

  return (
    <div className="container orders-page">
      <h1>طلباتي</h1>

      {/* Status tabs (scroll sideways on small phones) */}
      <div className="orders-tabs" role="tablist" aria-label="حالة الطلب">
        <button
          type="button"
          role="tab"
          aria-selected={!status}
          className={!status ? 'orders-tab active' : 'orders-tab'}
          onClick={() => setStatus('')}
        >
          الكل <span>{allOrders.length}</span>
        </button>
        {STATUS_ORDER.map((value) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={status === value}
            className={status === value ? 'orders-tab active' : 'orders-tab'}
            onClick={() => setStatus(value)}
          >
            {ORDER_STATUS_AR[value]} <span>{counts[value] ?? 0}</span>
          </button>
        ))}
      </div>

      {/* Search + sort */}
      <div className="orders-toolbar">
        <label className="orders-search">
          <Search size={18} aria-hidden="true" />
          <input
            type="search"
            placeholder="ابحث برقم الطلب أو اسم المنتج..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>
        <select
          className="orders-sort"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          aria-label="ترتيب الطلبات"
        >
          <option value="newest">الأحدث أولاً</option>
          <option value="oldest">الأقدم أولاً</option>
          <option value="total">الأعلى سعراً</option>
        </select>
      </div>

      {orders.length === 0 ? (
        <p className="orders-empty">
          {search.trim() ? 'لا توجد طلبات تطابق البحث.' : 'لا توجد طلبات بهذه الحالة.'}
        </p>
      ) : (
        <table className="orders-table">
          <thead>
            <tr>
              <th>الطلب</th>
              <th>التاريخ</th>
              <th className="num">القطع</th>
              <th className="num">الإجمالي</th>
              <th>الحالة</th>
              <th>
                <span className="visually-hidden">التفاصيل</span>
              </th>
            </tr>
          </thead>
          {orders.map((order) => {
            const isOpen = openId === order.id
            const toggle = () => setOpenId(isOpen ? null : order.id)
            return (
              // One <tbody> per order keeps the row and its items together.
              <tbody key={order.id} className={isOpen ? 'orders-group open' : 'orders-group'}>
                <tr className="orders-row" onClick={toggle}>
                  <td className="orders-id">
                    <strong>#{order.id}</strong>
                  </td>
                  <td className="orders-date">{formatDate(order.createdAt)}</td>
                  <td className="num orders-count">
                    {itemCount(order)} {itemCount(order) === 1 ? 'قطعة' : 'قطع'}
                  </td>
                  <td className="num orders-total">
                    <strong>{formatPrice(order.total)}</strong>
                  </td>
                  <td className="orders-progress">
                    <OrderProgress status={order.status} label={ORDER_STATUS_AR[order.status] ?? order.status} />
                  </td>
                  <td className="orders-toggle">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={`order-items-${order.id}`}
                      onClick={(e) => {
                        e.stopPropagation() // the row's own click would toggle it back
                        toggle()
                      }}
                    >
                      {isOpen ? 'إخفاء' : 'التفاصيل'}
                      <ChevronDown size={16} aria-hidden="true" />
                    </button>
                  </td>
                </tr>

                {isOpen && (
                  <tr className="orders-items-row" id={`order-items-${order.id}`}>
                    <td colSpan={6}>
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
                    </td>
                  </tr>
                )}
              </tbody>
            )
          })}
        </table>
      )}
    </div>
  )
}
