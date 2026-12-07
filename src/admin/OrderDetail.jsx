/*
 * OrderDetail.jsx — /admin/orders/:id : one order's details.
 *   left:  the items (product, price, quantity, line total) and the order total
 *   right: status dropdown + delivery details
 *
 * Name, phone, address and prices are the copies saved when the order was placed,
 * so they don't change if the customer edits their details or a product changes later.
 */
import { useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Download, Loader2, Printer } from 'lucide-react'
import OrderProgress from '../components/OrderProgress'
import Invoice from './Invoice'
import { downloadInvoicePdf } from './invoicePdf'
import { formatPrice } from '../utils/format'
import { useAdminData } from './AdminDataContext'
import CatalogGate from './CatalogGate'
import OrderStatusSelect from './OrderStatusSelect'
import { formatDate } from './orderUtils'
import { ORDER_STATUSES } from './resources'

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
  const invoiceRef = useRef(null)
  const [downloading, setDownloading] = useState(false)
  const [invoiceError, setInvoiceError] = useState(null)

  const downloadPdf = async () => {
    setDownloading(true)
    setInvoiceError(null)
    try {
      await downloadInvoicePdf(invoiceRef.current, `invoice-${order.id}.pdf`)
    } catch (err) {
      setInvoiceError(err.message || 'Something went wrong.')
    } finally {
      setDownloading(false)
    }
  }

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
        <div className="admin-invoice-actions">
          <button type="button" className="admin-btn admin-btn-ghost" onClick={() => window.print()}>
            <Printer size={18} /> Print invoice
          </button>
          <button type="button" className="admin-btn" onClick={downloadPdf} disabled={downloading}>
            {downloading ? <Loader2 size={18} className="admin-spin" /> : <Download size={18} />}
            {downloading ? 'Preparing…' : 'Download PDF'}
          </button>
          {invoiceError && (
            <p className="admin-error" role="alert">
              Couldn't create the PDF: {invoiceError}
            </p>
          )}
        </div>
      </div>

      <Invoice order={order} ref={invoiceRef} />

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
            <div className="admin-detail-progress">
              <OrderProgress
                status={order.status}
                label={ORDER_STATUSES.find((s) => s.value === order.status)?.label ?? order.status}
              />
            </div>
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
