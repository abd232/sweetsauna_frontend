/*
 * Layout.jsx — the frame around every page:
 *   Header (top) → the current page → Footer (bottom), plus the cart drawer.
 * <Outlet /> is where React Router puts the current page.
 */
import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import CartDrawer from './CartDrawer'
import Footer from './Footer'
import Header from './Header'

export default function Layout() {
  const { pathname } = useLocation()

  // Start each new page at the top.
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <>
      <Header />
      <main style={{ minHeight: '60vh' }}>
        <Outlet />
      </main>
      <Footer />
      <CartDrawer />
    </>
  )
}
