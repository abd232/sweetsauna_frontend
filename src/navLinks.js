/*
 * navLinks.js — the site's pages, in menu order.
 * Used by the desktop header nav and the mobile menu. Add a page here and it shows in both.
 */
import { Home, Package, Store } from 'lucide-react'

export const NAV_LINKS = [
  { to: '/', label: 'الرئيسية', icon: Home },
  { to: '/store', label: 'المتجر', icon: Store },
  { to: '/orders', label: 'الطلبات', icon: Package },
]
