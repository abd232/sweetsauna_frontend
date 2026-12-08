/*
 * AccountPage.jsx — /account : "حسابي".
 * Needs a signed-in shopper: if not signed in, the sign-in pop-up opens (same as /orders).
 *   1. Summary   — number of orders, delivered, total spent (cancelled orders don't count).
 *   2. بياناتي    — edit the name (the phone is the login, so it's shown but can't change).
 *   3. عناويني    — saved delivery addresses: add, edit, delete, make main (the cart picks from these).
 *   4. الأجهزة    — phones/browsers signed in to this account; sign out here or everywhere.
 */
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { Loader2, LogIn, LogOut, MapPin, Monitor, Pencil, Plus, Smartphone, Star, Trash2, UserRound } from 'lucide-react'
import {
  CUSTOMER_ME_KEY,
  MY_DEVICES_KEY,
  MY_ORDERS_KEY,
  getMyDevices,
  getMyOrders,
  updateCustomerMe,
} from '../api/customer'
import AddressForm from '../customer/AddressForm'
import { useCustomer } from '../customer/CustomerContext'
import { useAddresses } from '../customer/useAddresses'
import { formatPrice } from '../utils/format'
import { countByStatus } from '../utils/orders'
import './SimplePage.css'
import './AccountPage.css'

const MAX_ADDRESSES = 10 // same limit as the backend (CustomerAddress.MaxPerCustomer)

const prettyPhone =(digits) => digits?.replace(/^(\d{3})(\d{3})(\d{4})$/, '$1 $2 $3')

const formatDate = (iso) =>
  new Date(iso).toLocaleDateString('ar', { day: 'numeric', month: 'long', year: 'numeric', numberingSystem: 'latn' })

export default function AccountPage() {
  const { customer, isSignedIn, isLoading: checkingSignIn, requireCustomer } = useCustomer()

  // Not signed in → open the sign-in pop-up once the check is done.
  useEffect(() => {
    if (!checkingSignIn && !isSignedIn) requireCustomer()
  }, [checkingSignIn, isSignedIn, requireCustomer])

  if (checkingSignIn) {
    return (
      <div className="container simple-page">
        <Loader2 size={36} className="spin" />
      </div>
    )
  }

  if (!isSignedIn) {
    return (
      <div className="container simple-page">
        <UserRound size={56} strokeWidth={1.4} />
        <h1>حسابي</h1>
        <p>سجّل دخولك برقم جوالك لعرض حسابك.</p>
        <button type="button" className="btn btn-primary" onClick={() => requireCustomer()}>
          <LogIn size={18} /> تسجيل الدخول
        </button>
      </div>
    )
  }

  return (
    <div className="container account-page">
      <h1>حسابي</h1>
      <OrdersSummary />
      {/* key: start the form fresh if the saved details change (e.g. signed in as someone else) */}
      <DetailsForm key={customer.name} customer={customer} />
      <AddressesCard />
      <DevicesList />
    </div>
  )
}

/** Three small number cards + a link to /orders. */
function OrdersSummary() {
  const orders = useQuery({ queryKey: MY_ORDERS_KEY, queryFn: getMyOrders })

  const list = orders.data ?? []
  const counts = countByStatus(list)
  const spent = list.filter((o) => o.status !== 'cancelled').reduce((sum, o) => sum + o.total, 0)
  const show = (value) => (orders.isLoading ? '…' : orders.isError ? '—' : value)

  return (
    <section className="account-card">
      <div className="account-card-head">
        <h2>طلباتي</h2>
        <Link to="/orders" className="account-link">
          عرض طلباتي
        </Link>
      </div>
      <div className="account-stats">
        <div className="account-stat">
          <span>عدد الطلبات</span>
          <strong>{show(list.length)}</strong>
        </div>
        <div className="account-stat">
          <span>تم التوصيل</span>
          <strong>{show(counts.delivered ?? 0)}</strong>
        </div>
        <div className="account-stat">
          <span>المجموع</span>
          <strong>{show(formatPrice(spent))}</strong>
        </div>
      </div>
    </section>
  )
}

/** Name form (addresses are in the "عناويني" card). Saves with PUT /api/customer/me. */
function DetailsForm({ customer }) {
  const queryClient = useQueryClient()
  const [name, setName] = useState(customer.name ?? '')
  const [errors, setErrors] = useState({})

  const save = useMutation({
    mutationFn: () => updateCustomerMe(name.trim()),
    onSuccess: (me) => {
      setErrors({})
      queryClient.setQueryData(CUSTOMER_ME_KEY, me) // header menu + cart show the new name/address
      toast.success('تم التعديل')
    },
    onError: (err) => {
      setErrors(err.fieldErrors ?? {})
      toast.error(err.fieldErrors && Object.keys(err.fieldErrors).length ? 'تحقق من الحقول المحددة' : err.message)
    },
  })

  const changed = name.trim() !== (customer.name ?? '')

  return (
    <section className="account-card">
      <div className="account-card-head">
        <h2>بياناتي</h2>
      </div>
      <form
        className="account-form"
        onSubmit={(e) => {
          e.preventDefault()
          save.mutate()
        }}
      >
        <label className="account-field">
          <span>الاسم</span>
          <input autoComplete="name" maxLength={100} value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        {errors.name && <p className="account-error">{errors.name}</p>}

        <div className="account-field">
          <span>رقم الجوال</span>
          <bdi dir="ltr" className="account-phone">
            {prettyPhone(customer.phoneNumber)}
          </bdi>
        </div>

        <button type="submit" className="btn btn-primary account-save" disabled={!changed || save.isPending}>
          {save.isPending ? <Loader2 size={20} className="spin" /> : 'حفظ'}
        </button>
      </form>
    </section>
  )
}

/** "عناويني": saved delivery addresses — add, edit, delete, make main. */
function AddressesCard() {
  const { addresses, isLoading, isError, refetch, add, update, remove, makeDefault, isBusy } = useAddresses()
  const [editingId, setEditingId] = useState(null) // address being edited, or 'new'
  const [confirmDeleteId, setConfirmDeleteId] = useState(null)

  return (
    <section className="account-card">
      <div className="account-card-head">
        <h2>عناويني</h2>
        {editingId !== 'new' && addresses.length < MAX_ADDRESSES && (
          <button type="button" className="account-link" onClick={() => setEditingId('new')}>
            <Plus size={16} /> عنوان جديد
          </button>
        )}
      </div>

      {editingId === 'new' && (
        <div className="account-address-form">
          <AddressForm
            onSave={async (values) => {
              await add(values)
              setEditingId(null)
            }}
            onCancel={() => setEditingId(null)}
          />
        </div>
      )}

      {isLoading ? (
        <Loader2 size={24} className="spin" />
      ) : isError ? (
        <p className="account-muted">
          تعذر تحميل العناوين.{' '}
          <button type="button" className="account-link" onClick={() => refetch()}>
            إعادة المحاولة
          </button>
        </p>
      ) : addresses.length === 0 ? (
        editingId !== 'new' && <p className="account-muted">لا توجد عناوين محفوظة. أضف عنواناً لتتمكن من الطلب.</p>
      ) : (
        <ul className="account-addresses">
          {addresses.map((a) =>
            editingId === a.id ? (
              <li key={a.id} className="account-address account-address-form">
                <AddressForm
                  initial={a}
                  onSave={async (values) => {
                    await update({ id: a.id, ...values })
                    setEditingId(null)
                  }}
                  onCancel={() => setEditingId(null)}
                />
              </li>
            ) : (
              <li key={a.id} className="account-address">
                <MapPin size={20} />
                <div className="account-address-info">
                  <strong>
                    {a.label}
                    {a.isDefault && <span className="account-badge">الرئيسي</span>}
                  </strong>
                  <span className="account-muted">{a.text}</span>
                </div>

                {confirmDeleteId === a.id ? (
                  <div className="account-address-actions">
                    <span>حذف العنوان؟</span>
                    <button
                      type="button"
                      className="account-link account-link-danger"
                      disabled={isBusy}
                      onClick={() => {
                        remove(a.id)
                        setConfirmDeleteId(null)
                      }}
                    >
                      نعم
                    </button>
                    <button type="button" className="account-link" onClick={() => setConfirmDeleteId(null)}>
                      إلغاء
                    </button>
                  </div>
                ) : (
                  <div className="account-address-actions">
                    {!a.isDefault && (
                      <button type="button" className="account-link" disabled={isBusy} onClick={() => makeDefault(a.id)}>
                        <Star size={15} /> جعله الرئيسي
                      </button>
                    )}
                    <button type="button" className="account-link" onClick={() => setEditingId(a.id)}>
                      <Pencil size={15} /> تعديل
                    </button>
                    <button
                      type="button"
                      className="account-link account-link-danger"
                      onClick={() => setConfirmDeleteId(a.id)}
                    >
                      <Trash2 size={15} /> حذف
                    </button>
                  </div>
                )}
              </li>
            ),
          )}
        </ul>
      )}
    </section>
  )
}

/** Devices signed in to this account + sign-out buttons. */
function DevicesList() {
  const { signOut, signOutAll } = useCustomer()
  const devices = useQuery({ queryKey: MY_DEVICES_KEY, queryFn: getMyDevices })
  const [confirmAll, setConfirmAll] = useState(false)
  const [busy, setBusy] = useState(false)

  const run = async (action) => {
    setBusy(true)
    await action()
    setBusy(false) // only matters if it failed; on success the page switches to "signed out"
  }

  return (
    <section className="account-card">
      <div className="account-card-head">
        <h2>الأجهزة</h2>
      </div>

      {devices.isLoading ? (
        <Loader2 size={24} className="spin" />
      ) : devices.isError ? (
        <p className="account-muted">تعذر تحميل الأجهزة.</p>
      ) : (
        <ul className="account-devices">
          {devices.data.map((d) => {
            const info = describeDevice(d.userAgent)
            const Icon = info.mobile ? Smartphone : Monitor
            return (
              <li key={d.id} className="account-device">
                <Icon size={22} />
                <div>
                  <strong>
                    {info.label}
                    {d.isCurrent && <span className="account-badge">هذا الجهاز</span>}
                  </strong>
                  <span className="account-muted">آخر استخدام: {formatDate(d.lastSeenAt)}</span>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      <div className="account-actions">
        <button type="button" className="btn btn-outline" disabled={busy} onClick={() => run(signOut)}>
          <LogOut size={18} /> تسجيل الخروج
        </button>

        {confirmAll ? (
          <div className="account-confirm">
            <span>تسجيل الخروج من كل الأجهزة؟</span>
            <button type="button" className="btn account-danger" disabled={busy} onClick={() => run(signOutAll)}>
              نعم
            </button>
            <button type="button" className="btn btn-outline" disabled={busy} onClick={() => setConfirmAll(false)}>
              إلغاء
            </button>
          </div>
        ) : (
          <button type="button" className="btn account-danger-outline" onClick={() => setConfirmAll(true)}>
            <LogOut size={18} /> تسجيل الخروج من جميع الأجهزة
          </button>
        )}
      </div>
    </section>
  )
}

/** "Mozilla/5.0 (iPhone…) … Safari" → { label: 'Safari · iPhone', mobile: true }. Rough, for display only. */
function describeDevice(userAgent = '') {
  const ua = userAgent ?? ''
  const browser = /Edg\//.test(ua)
    ? 'Edge'
    : /OPR\/|Opera/.test(ua)
      ? 'Opera'
      : /SamsungBrowser/.test(ua)
        ? 'Samsung Internet'
        : /Firefox\//.test(ua)
          ? 'Firefox'
          : /Chrome\/|CriOS/.test(ua)
            ? 'Chrome'
            : /Safari\//.test(ua)
              ? 'Safari'
              : 'متصفح'
  const system = /iPhone/.test(ua)
    ? 'iPhone'
    : /iPad/.test(ua)
      ? 'iPad'
      : /Android/.test(ua)
        ? 'Android'
        : /Windows/.test(ua)
          ? 'Windows'
          : /Mac OS X|Macintosh/.test(ua)
            ? 'Mac'
            : /Linux/.test(ua)
              ? 'Linux'
              : 'جهاز غير معروف'
  return { label: `${browser} · ${system}`, mobile: /Mobi|iPhone|Android/.test(ua) }
}
