/*
 * Header.jsx — the dark bar at the top of every page.
 *
 *   Phone:   [☰]  SWEET SAUNA  [👤][🛒]
 *   Desktop: SWEET SAUNA   الرئيسية  المتجر  الطلبات   [👤][🛒]
 *
 * It sticks to the top while scrolling.
 */
import { useCallback, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Menu, ShoppingBag } from 'lucide-react'
import { useCart } from '../cart/CartContext'
import { NAV_LINKS } from '../navLinks'
import AccountMenu from './AccountMenu'
import MobileMenu from './MobileMenu'
import './Header.css'

export default function Header() {
  const { count, openCart } = useCart()
  const [menuOpen, setMenuOpen] = useState(false)
  const closeMenu = useCallback(() => setMenuOpen(false), [])

  return (
    <header className="header">
      <div className="container header-inner">
        {/* Menu button: phones only */}
        <button
          type="button"
          className="icon-btn header-menu-btn"
          onClick={() => setMenuOpen(true)}
          aria-label="فتح القائمة"
        >
          <Menu size={24} />
        </button>

        <Link to="/" className="header-logo">
          <img src="/images/logo.jpg" alt="" width="36" height="36" />
          <span>SWEET SAUNA</span>
        </Link>

        {/* Page links: tablet and desktop only */}
        <nav className="header-nav" aria-label="القائمة الرئيسية">
          {NAV_LINKS.map((link) => (
            <NavLink key={link.to} to={link.to} end className="header-link">
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="header-actions">
          <AccountMenu />
          <button type="button" className="icon-btn header-cart" onClick={openCart} aria-label="سلة التسوق">
            <ShoppingBag size={24} />
            {count > 0 && <span className="cart-badge">{count > 9 ? '9+' : count}</span>}
          </button>
        </div>
      </div>

      <MobileMenu isOpen={menuOpen} onClose={closeMenu} />
    </header>
  )
}
