/*
 * AccountMenu.jsx — the 👤 button in the shop header.
 *   Not signed in → opens the sign-in pop-up.
 *   Signed in     → small menu: name + phone, "حسابي", "طلباتي", "تسجيل الخروج".
 */
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { LogOut, Package, UserRound } from 'lucide-react'
import { useCustomer } from '../customer/CustomerContext'
import './AccountMenu.css'

const prettyPhone = (digits) => digits?.replace(/^(\d{3})(\d{3})(\d{4})$/, '$1 $2 $3')

export default function AccountMenu() {
  const { customer, isSignedIn, requireCustomer, signOut } = useCustomer()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  // Close on outside click / Escape.
  useEffect(() => {
    if (!open) return
    const onClick = (e) => !ref.current.contains(e.target) && setOpen(false)
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', onClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const onButton = () => (isSignedIn ? setOpen((v) => !v) : requireCustomer())

  return (
    <div className="account" ref={ref}>
      <button
        type="button"
        className={isSignedIn ? 'icon-btn account-btn signed-in' : 'icon-btn account-btn'}
        onClick={onButton}
        aria-label={isSignedIn ? 'حسابي' : 'تسجيل الدخول'}
        aria-expanded={isSignedIn ? open : undefined}
      >
        <UserRound size={23} />
      </button>

      {open && customer && (
        <div className="account-menu" role="menu">
          <div className="account-menu-head">
            <strong>{customer.name}</strong>
            <bdi dir="ltr">{prettyPhone(customer.phoneNumber)}</bdi>
          </div>
          <Link to="/account" className="account-item" role="menuitem" onClick={() => setOpen(false)}>
            <UserRound size={18} /> حسابي
          </Link>
          <Link to="/orders" className="account-item" role="menuitem" onClick={() => setOpen(false)}>
            <Package size={18} /> طلباتي
          </Link>
          <button
            type="button"
            className="account-item account-logout"
            role="menuitem"
            onClick={async () => {
              setOpen(false)
              await signOut()
            }}
          >
            <LogOut size={18} /> تسجيل الخروج
          </button>
        </div>
      )}
    </div>
  )
}
