/*
 * Layout.jsx — the frame around every page:
 *   Header (top) → the current page → Footer (bottom), plus the cart drawer.
 * <Outlet /> is where React Router puts the current page.
 */
import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { useMediaQuery } from '../hooks/useMediaQuery'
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
      <ShopToaster />
    </>
  )
}

/**
 * Pop-up messages for the shop ("تمت الإضافة إلى السلة", errors…): Arabic, right-to-left, brand colors.
 * Phones and tablets: top center, below the header. PC (1024px and wider, same as theme.css "desktop"): bottom right corner.
 */
function ShopToaster() {
  const isDesktop = useMediaQuery('(min-width: 1024px)')

  return (
    <Toaster
      position={isDesktop ? 'bottom-right' : 'top-center'}
      // The page is right-to-left, which flips "right" to the left side; ltr here keeps it on the real right.
      // (The text inside each toast stays rtl — see style below.) Phones: below the header.
      containerStyle={isDesktop ? { direction: 'ltr' } : { top: 80, direction: 'ltr' }}
      toastOptions={{
        duration: 3000,
        style: {
          direction: 'rtl',
          fontFamily: 'var(--font-main)',
          fontWeight: 600,
          color: 'var(--color-dark)',
          background: '#fff',
          border: '1px solid var(--color-border)',
          borderRadius: 'var(--radius)',
          boxShadow: 'var(--shadow)',
          padding: isDesktop ? '20px 20px' : '10px 14px', // PC: taller toasts
        },
        success: { iconTheme: { primary: 'var(--color-success)', secondary: '#fff' } },
        error: { duration: 5000, iconTheme: { primary: 'var(--color-danger)', secondary: '#fff' } },
      }}
    />
  )
}
