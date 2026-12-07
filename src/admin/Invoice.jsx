/*
 * Invoice.jsx — the printable invoice for one order (Arabic + English labels, A4 size).
 *
 * It sits on the order details page but is invisible on screen. It's used two ways:
 *   - "Download PDF": invoicePdf.js takes a picture of it and saves it as a PDF file
 *   - "Print":        the print styles in invoice.css show only the invoice
 *
 * Prices are the ones saved with the order (discounts already applied), so the invoice
 * never changes even if a product or discount changes later.
 */
import { forwardRef } from 'react'
import { createPortal } from 'react-dom'
import { formatPrice } from '../utils/format'
import './invoice.css'

const formatInvoiceDate = (iso) =>
  new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' })

/** "العربي" with "English" under it. */
function Label({ ar, en }) {
  return (
    <>
      <span className="inv-ar">{ar}</span>
      <span className="inv-en">{en}</span>
    </>
  )
}

const Invoice = forwardRef(function Invoice({ order }, ref) {
  const pieces = order.items.reduce((sum, item) => sum + item.quantity, 0)

  // Rendered straight into <body>, outside the admin layout, so printing can show only the invoice.
  return createPortal(
    <div className="invoice-stage" aria-hidden="true">
      <article className="invoice" dir="rtl" ref={ref}>
        {/* Header: shop on one side, "Invoice" + number and date on the other */}
        <header className="inv-header">
          <div className="inv-shop">
            <img src="/images/logo.jpg" alt="" className="inv-logo" />
            <div>
              <strong className="inv-shop-name">Sweet Sauna</strong>
              <span className="inv-en">سويت ساونا</span>
            </div>
          </div>
          <div className="inv-title">
            <h1>
              فاتورة <span>INVOICE</span>
            </h1>
            <dl className="inv-meta">
              <dt>
                <Label ar="رقم الفاتورة" en="Invoice no." />
              </dt>
              <dd>#{order.id}</dd>
              <dt>
                <Label ar="التاريخ" en="Date" />
              </dt>
              <dd>{formatInvoiceDate(order.createdAt)}</dd>
            </dl>
          </div>
        </header>

        {/* Customer */}
        <section className="inv-customer">
          <h2>
            <Label ar="فاتورة إلى" en="Bill to" />
          </h2>
          <p className="inv-customer-name">{order.customerName}</p>
          <p dir="ltr" className="inv-phone">
            {order.phoneNumber}
          </p>
          <p dir="auto">{order.address}</p>
        </section>

        {/* Items */}
        <table className="inv-table">
          <thead>
            <tr>
              <th className="inv-num-col">#</th>
              <th>
                <Label ar="المنتج" en="Product" />
              </th>
              <th className="num">
                <Label ar="سعر الوحدة" en="Unit price" />
              </th>
              <th className="num">
                <Label ar="الكمية" en="Qty" />
              </th>
              <th className="num">
                <Label ar="المجموع" en="Amount" />
              </th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((item, index) => (
              <tr key={index}>
                <td className="inv-num-col">{index + 1}</td>
                <td>
                  <span className="inv-product">{item.arabicName || item.name}</span>
                  {item.arabicName && item.name && <span className="inv-en">{item.name}</span>}
                </td>
                <td className="num">{formatPrice(item.price)}</td>
                <td className="num">{item.quantity}</td>
                <td className="num">{formatPrice(item.price * item.quantity)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Totals */}
        <div className="inv-totals">
          <div className="inv-totals-row">
            <span>
              <Label ar="عدد القطع" en="Items" />
            </span>
            <span>{pieces}</span>
          </div>
          <div className="inv-totals-row inv-grand">
            <span>
              <Label ar="الإجمالي" en="Total" />
            </span>
            <span>{formatPrice(order.total)}</span>
          </div>
          <p className="inv-note">
            الأسعار شاملة الخصومات <span className="inv-en">Prices include discounts</span>
          </p>
        </div>

        <footer className="inv-footer">
          <strong>شكراً لتسوقكم معنا!</strong>
          <span className="inv-en">Thank you for shopping with Sweet Sauna</span>
        </footer>
      </article>
    </div>,
    document.body,
  )
})

export default Invoice
