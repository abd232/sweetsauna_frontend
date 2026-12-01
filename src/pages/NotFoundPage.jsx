/*
 * NotFoundPage.jsx — shown for any address that isn't one of our pages.
 */
import { Link } from 'react-router-dom'
import './SimplePage.css'

export default function NotFoundPage() {
  return (
    <div className="container simple-page">
      <span className="simple-page-code">404</span>
      <h1>الصفحة غير موجودة</h1>
      <p>ربما تم نقل الصفحة أو أن الرابط غير صحيح.</p>
      <Link to="/" className="btn btn-primary">
        العودة إلى الرئيسية
      </Link>
    </div>
  )
}
