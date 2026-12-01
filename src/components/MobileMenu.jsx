/*
 * MobileMenu.jsx — the sidebar that slides in from the right on phones
 * when you tap ☰. Tapping a link, the ✕, the dark background or Escape closes it.
 */
import { NavLink } from 'react-router-dom'
import { X } from 'lucide-react'
import { useOverlay } from '../hooks/useOverlay'
import { NAV_LINKS } from '../navLinks'
import './Drawer.css'

export default function MobileMenu({ isOpen, onClose }) {
  useOverlay(isOpen, onClose)

  if (!isOpen) return null

  return (
    <>
      <div className="backdrop" onClick={onClose} />
      <aside className="drawer drawer-start drawer-dark" role="dialog" aria-modal="true" aria-label="القائمة">
        <div className="drawer-header">
          <span className="drawer-title">SWEET SAUNA</span>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="إغلاق">
            <X size={22} />
          </button>
        </div>

        <nav className="mobile-menu-links">
          {NAV_LINKS.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} end onClick={onClose} className="mobile-menu-link">
              <Icon size={20} />
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  )
}
