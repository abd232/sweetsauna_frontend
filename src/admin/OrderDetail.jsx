/*
 * OrderDetail.jsx — /admin/orders/:id : one order's details.
 *   left:  the items (product, price, quantity, line total) and the order total
 *   right: status dropdown + customer info
 */
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { formatPrice } from '../utils/format'
import { useAdminData } from './AdminDataContext'
import OrderStatusSelect from './OrderStatusSelect'
import { formatDate, orderTotal } from './orderUtils'

export default function OrderDetail() {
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

  const customer = data.users.find((user) => user.id === order.userId)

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
              {order.items.map((item) => (
                <tr key={item.productId}>
                  <td>
                    {data.products.some((p) => p.id === item.productId) ? (
                      <Link to={`/admin/products/${item.productId}`} className="admin-link">
                        {item.name}
                      </Link>
                    ) : (
                      item.name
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
                  <strong>{formatPrice(orderTotal(order))}</strong>
                </td>
              </tr>
            </tfoot>
          </table>
        </section>

        <div>
          <section className="admin-card">
            <h2 className="admin-card-title">Status</h2>
            <OrderStatusSelect order={order} />
            <p className="admin-help">Changes are applied immediately.</p>
          </section>

          <section className="admin-card">
            <h2 className="admin-card-title">Customer</h2>
            {customer ? (
              <dl className="admin-details">
                <dt>Name</dt>
                <dd>{customer.name}</dd>
                <dt>Phone</dt>
                <dd>{customer.phoneNumber}</dd>
                <dt>Address</dt>
                <dd>{customer.address}</dd>
                <dt>Authenticated</dt>
                <dd>
                  {customer.isAuthenticated ? (
                    <span className="admin-badge admin-badge-green">Yes</span>
                  ) : (
                    <span className="admin-badge">No</span>
                  )}
                </dd>
              </dl>
            ) : (
              <p className="admin-muted">This user no longer exists.</p>
            )}
          </section>
        </div>
      </div>
    </>
  )
}
