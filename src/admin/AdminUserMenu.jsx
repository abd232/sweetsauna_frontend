/*
 * AdminUserMenu.jsx — the signed-in admin in the top-right of the admin header.
 *
 *   [ (AD)  Admin           ▾ ]
 *           Administrator
 *        ┌──────────────────────┐
 *        │ Admin                │
 *        │ admin@sweetsauna     │
 *        ├──────────────────────┤
 *        │ ↗ View site          │
 *        ├──────────────────────┤
 *        │ ⎋ Log out            │  (red)
 *        └──────────────────────┘
 *
 * Closes when you click outside it or press Escape.
 * There's no real login yet: the admin's details are a placeholder and
 * "Log out" just goes back to the shop. Both get wired up when auth is added.
 */
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ChevronDown, ExternalLink, LogOut, ShieldCheck } from 'lucide-react'

// Placeholder until auth exists.
const ADMIN = { name: 'Admin', role: 'Administrator', email: 'admin@sweetsauna' }

export default function AdminUserMenu() {
  const [open, setOpen] = useState(false)
  const menuRef = useRef(null)
  const navigate = useNavigate()

  // Close on outside click or Escape.
  useEffect(() => {
    if (!open) return
    const onClick = (event) => {
      if (!menuRef.current.contains(event.target)) setOpen(false)
    }
    const onKey = (event) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const logOut = () => {
    setOpen(false)
    // TODO (auth): call the logout endpoint first.
    navigate('/')
  }

  const initials = ADMIN.name.slice(0, 2).toUpperCase()

  return (
    <div className="admin-user" ref={menuRef}>
      <button
        type="button"
        className={open ? 'admin-user-btn open' : 'admin-user-btn'}
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
      >
        <span className="admin-avatar">{initials}</span>
        <span className="admin-user-text">
          <strong>{ADMIN.name}</strong>
          <span>{ADMIN.role}</span>
        </span>
        <ChevronDown size={18} className="admin-user-chevron" />
      </button>

      {open && (
        <div className="admin-user-menu" role="menu">
          <div className="admin-user-menu-header">
            <span className="admin-avatar admin-avatar-lg">{initials}</span>
            <div>
              <strong>{ADMIN.name}</strong>
              <span className="admin-muted">{ADMIN.email}</span>
              <span className="admin-role-badge">
                <ShieldCheck size={14} /> {ADMIN.role}
              </span>
            </div>
          </div>

          <Link to="/" className="admin-user-item" role="menuitem" onClick={() => setOpen(false)}>
            <ExternalLink size={18} /> View site
          </Link>

          <button type="button" className="admin-user-item admin-user-logout" role="menuitem" onClick={logOut}>
            <LogOut size={18} /> Log out
          </button>
        </div>
      )}
    </div>
  )
}
