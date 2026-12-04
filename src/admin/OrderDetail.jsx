/*
 * OrderDetail.jsx — /admin/orders/:id : one order's details.
 *   left:  the items (product, price, quantity, line total) and the order total
 *   right: status dropdown + delivery details
 *
 * Name, phone, address and prices are the copies saved when the order was placed,
 * so they don't change if the customer edits their details or a product changes later.
 */
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { formatPrice } from '../utils/format'
import { useAdminData } from './AdminDataContext'
import CatalogGate from './CatalogGate'
import OrderStatusSelect from './OrderStatusSelect'
import { formatDate } from './orderUtils'

export default function OrderDetail() {
  return (
    <CatalogGate>
      <OrderDetailPage />
    </CatalogGate>
  )
}

function OrderDetailPage() {
  const { id } = useParams()
  const { data } = useAdminData()
  const order = data.orders.find((o) => String(o.id) === id)

  if (!order) {
    return (
      <div className="admin-empty">
        <p>Order #{id} doesn't exist.</p>
        <Link to="/admin/orders" className="admin-btn">
          Back to orders
        </Link>
      </div>
    )
  }

  const user = data.users.find((u) => u.id === order.userId)

  return (
    <>
      <div className="admin-page-header">
        <div>
          <Link to="/admin/orders" className="admin-back">
            <ArrowLeft size={19} /> Orders
          </Link>
          <h1>Order #{order.id}</h1>
          <p className="admin-muted">Placed {formatDate(order.createdAt)}</p>
        </div>
      </div>

      <div className="admin-order-layout">
        <section className="admin-card">
          <h2 className="admin-card-title">Items</h2>
          <table className="admin-table">
            <thead>
              <tr>
                <th>Product</th>
                <th className="num">Price</th>
                <th className="num">Qty</th>
                <th className="num">Total</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((item, index) => (
                <tr key={index}>
                  <td>
                    {item.productId != null && data.products.some((p) => p.id === item.productId) ? (
                      <Link to={`/admin/products/${item.productId}`} className="admin-link">
                        {item.name}
                      </Link>
                    ) : (
                      <>
                        {item.name} <span className="admin-muted admin-small">(product deleted)</span>
                      </>
                    )}
                    {item.arabicName && (
                      <div className="admin-muted admin-small" dir="rtl">
                        {item.arabicName}
                      </div>
                    )}
                  </td>
                  <td className="num">{formatPrice(item.price)}</td>
                  <td className="num">{item.quantity}</td>
                  <td className="num">{formatPrice(item.price * item.quantity)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={3}>
                  <strong>Order total</strong>
                </td>
                <td className="num">
                  <strong>{formatPrice(order.total)}</strong>
                </td>
              </tr>
            </tfoot>
          </table>
        </section>

        <div>
          <section className="admin-card">
            <h2 className="admin-card-title">Status</h2>
            <OrderStatusSelect order={order} />
            <p className="admin-help">Saved immediately. The customer sees it on their orders page.</p>
          </section>

          <section className="admin-card">
            <h2 className="admin-card-title">Delivery</h2>
            <dl className="admin-details">
              <dt>Name</dt>
              <dd>{order.customerName}</dd>
              <dt>Phone</dt>
              <dd>
                <a href={`tel:${order.phoneNumber}`} className="admin-link">
                  {order.phoneNumber}
                </a>
              </dd>
              <dt>Address</dt>
              <dd dir="auto">{order.address}</dd>
              <dt>Account</dt>
              <dd>
                {user?.isBlocked ? (
                  <span className="admin-badge admin-badge-red">Blocked</span>
                ) : (
                  <span className="admin-badge admin-badge-green">Active</span>
                )}{' '}
                <span className="admin-muted admin-small">{user?.orderCount ?? '?'} orders in total</span>
              </dd>
            </dl>
          </section>
        </div>
      </div>
    </>
  )
}
