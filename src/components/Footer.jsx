/*
 * Footer.jsx — bottom of every page: logo, short description, page links.
 * Phone: everything stacked. Tablet and up: columns side by side.
 */
import { Link } from 'react-router-dom'
import { NAV_LINKS } from '../navLinks'
import './Footer.css'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div className="footer-about">
          <div className="footer-logo">
            <img src="/images/logo.jpg" alt="" width="44" height="44" loading="lazy" />
            <span>SWEET SAUNA</span>
          </div>
          <p>أفضل المنتجات المختارة بعناية لتساعدك على الراحة، الأناقة، والدعم اليومي.</p>
        </div>

        <div>
          <h3>روابط سريعة</h3>
          <ul className="footer-links">
            {NAV_LINKS.map((link) => (
              <li key={link.to}>
                <Link to={link.to}>{link.label}</Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        <p>جميع الحقوق محفوظة © {new Date().getFullYear()} Sweet Sauna</p>
      </div>
    </footer>
  )
}
