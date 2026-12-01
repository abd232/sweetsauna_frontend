/*
 * AdminLayout.jsx — the frame around every admin page (separate from the shop):
 *
 *   ┌──────────────┬──────────────────────────────────────┐
 *   │ Sweet Sauna  │  top bar     View site ↗  (AD) Admin ▾│
 *   │ Admin        ├──────────────────────────────────────┤
 *   │ Dashboard    │                                      │
 *   │ CATALOG      │   <Outlet />  ← the current admin    │
 *   │  Products    │                 page goes here       │
 *   │  ...         │                                      │
 *   │ CUSTOMERS    │                                      │
 *   │  Users       │                                      │
 *   │  Orders      │                                      │
 *   └──────────────┴──────────────────────────────────────┘
 *
 * English, left-to-right, built for laptop screens.
 * <AdminDataProvider> holds the admin data for every admin page.
 */
import { Link, NavLink, Outlet } from 'react-router-dom'
import { ExternalLink, FolderTree, LayoutDashboard, Package, Percent, Receipt, Rows3, Tag, Users } from 'lucide-react'
import AdminDataProvider from './AdminDataProvider'
import AdminUserMenu from './AdminUserMenu'
import { SECTIONS, titleOf, toSlug } from './resources'
import './admin.css'

const ADMIN_ICONS = {
  products: Package,
  categories: FolderTree,
  tags: Tag,
  specialMenus: Rows3,
  discounts: Percent,
  users: Users,
  orders: Receipt,
}

export default function AdminLayout() {
  return (
    <AdminDataProvider>
      <div className="admin" dir="ltr" lang="en">
        <aside className="admin-sidebar">
          <Link to="/admin" className="admin-brand">
            <img src="/images/logo.jpg" alt="" width="38" height="38" />
            <div>
              <strong>Sweet Sauna</strong>
              <span>Admin</span>
            </div>
          </Link>

          <nav className="admin-nav">
            <NavLink to="/admin" end className="admin-nav-link">
              <LayoutDashboard size={21} /> Dashboard
            </NavLink>

            {SECTIONS.map((section) => (
              <div key={section.title} className="admin-nav-section">
                <span className="admin-nav-heading">{section.title}</span>
                {section.keys.map((key) => {
                  const Icon = ADMIN_ICONS[key]
                  return (
                    <NavLink key={key} to={`/admin/${toSlug(key)}`} className="admin-nav-link">
                      <Icon size={21} /> {titleOf(key)}
                    </NavLink>
                  )
                })}
              </div>
            ))}
          </nav>
        </aside>

        <div className="admin-main">
          <header className="admin-topbar">
            <span className="admin-preview-note" title="Users, blocking and orders use sample data until auth is built">
              Catalog is live · Users &amp; orders are preview data
            </span>
            <div className="admin-topbar-right">
              <Link to="/" className="admin-topbar-link">
                View site <ExternalLink size={18} />
              </Link>
              <AdminUserMenu />
            </div>
          </header>

          <main className="admin-content">
            <Outlet />
          </main>
        </div>
      </div>
    </AdminDataProvider>
  )
}
