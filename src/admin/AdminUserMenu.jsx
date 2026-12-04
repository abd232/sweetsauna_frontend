/*
 * AdminUserMenu.jsx — the signed-in admin in the top-right of the admin header.
 *
 *   [ (AD)  Admin           ▾ ]
 *           Administrator
 *        ┌──────────────────────┐
 *        │ Admin                │
 *        │ Two-step sign-in on  │
 *        ├──────────────────────┤
 *        │ ↗ View site          │
 *        ├──────────────────────┤
 *        │ ⎋ Log out            │  (red)
 *        └──────────────────────┘
 *
 * Closes when you click outside it or press Escape.
 * "Log out" ends the session on the server, clears cached admin data and
 * goes back to the login page.
 */
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { ChevronDown, ExternalLink, LogOut, ShieldCheck } from 'lucide-react'
import { ME_QUERY_KEY, logout, useMe } from '../api/auth'

const ROLE = 'Administrator'

export default function AdminUserMenu() {
  const [open, setOpen] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)
  const menuRef = useRef(null)
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { data: me } = useMe()
  const name = me?.userName ?? 'Admin'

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

  const logOut = async () => {
    setLoggingOut(true)
    try {
      await logout()
    } finally {
      // Forget everything this browser loaded as admin, then show the login page.
      queryClient.removeQueries({ queryKey: ['admin'] })
      queryClient.setQueryData(ME_QUERY_KEY, { isAuthenticated: false })
      navigate('/admin/login', { replace: true })
    }
  }

  const initials = name.slice(0, 2).toUpperCase()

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
          <strong>{name}</strong>
          <span>{ROLE}</span>
        </span>
        <ChevronDown size={18} className="admin-user-chevron" />
      </button>

      {open && (
        <div className="admin-user-menu" role="menu">
          <div className="admin-user-menu-header">
            <span className="admin-avatar admin-avatar-lg">{initials}</span>
            <div>
              <strong>{name}</strong>
              <span className="admin-muted">Two-step sign-in on</span>
              <span className="admin-role-badge">
                <ShieldCheck size={14} /> {ROLE}
              </span>
            </div>
          </div>

          <Link to="/" className="admin-user-item" role="menuitem" onClick={() => setOpen(false)}>
            <ExternalLink size={18} /> View site
          </Link>

          <button
            type="button"
            className="admin-user-item admin-user-logout"
            role="menuitem"
            onClick={logOut}
            disabled={loggingOut}
          >
            <LogOut size={18} /> {loggingOut ? 'Logging out…' : 'Log out'}
          </button>
        </div>
      )}
    </div>
  )
}
