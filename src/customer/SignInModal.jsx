/*
 * SignInModal.jsx — the shopper sign-in pop-up (Arabic, RTL).
 *
 *   1. phone    رقم الجوال (05X XXX XXXX)              → we text a 6-digit code
 *   2. code     the SMS code ("resend" after 60 s)       → known number: done
 *   3. details  name + address (new numbers only)        → done
 *
 * Phone: slides up from the bottom. Desktop: centered box.
 */
import { useEffect, useState } from 'react'
import { ArrowRight, Loader2, MessageSquareText, Phone, UserRound, X } from 'lucide-react'
import { register, startSignIn, verifyCode } from '../api/customer'
import { useOverlay } from '../hooks/useOverlay'
import './SignInModal.css'

/** "0501234567" → "050 123 4567" for display. */
const prettyPhone = (digits) => digits.replace(/^(\d{3})(\d{3})(\d{0,4}).*/, '$1 $2 $3').trim()

/** The first error message for a field from an ApiError, or the general message. */
const messageFor = (error, field) => error?.fieldErrors?.[field] ?? error?.message

export default function SignInModal({ onSignedIn, onClose }) {
  useOverlay(true, onClose)
  const [step, setStep] = useState('phone')
  const [phone, setPhone] = useState('')

  return (
    <>
      <div className="backdrop" onClick={onClose} />
      <div className="signin" role="dialog" aria-modal="true" aria-labelledby="signin-title">
        <button type="button" className="icon-btn signin-close" onClick={onClose} aria-label="إغلاق">
          <X size={22} />
        </button>

        {step === 'phone' && (
          <PhoneStep
            initial={phone}
            onSent={(number, result) => {
              setPhone(number)
              if (result.next === 'done') onSignedIn(null)
              else setStep('code')
            }}
          />
        )}
        {step === 'code' && (
          <CodeStep
            phone={phone}
            onBack={() => setStep('phone')}
            onVerified={(result) => (result.next === 'details' ? setStep('details') : onSignedIn(result.me))}
          />
        )}
        {step === 'details' && (
          <DetailsStep onDone={(result) => onSignedIn(result.me)} onRestart={() => setStep('phone')} />
        )}
      </div>
    </>
  )
}

/* ---------- Step 1: phone number ---------- */
function PhoneStep({ initial, onSent }) {
  const [value, setValue] = useState(initial ? prettyPhone(initial) : '')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  const digits = value.replace(/\D/g, '')
  const looksValid = /^05\d{8}$/.test(digits)

  const submit = async (event) => {
    event.preventDefault()
    if (!looksValid) {
      setError('أدخل رقم جوال صحيحاً يبدأ بـ 05 ويتكون من 10 أرقام.')
      return
    }
    setBusy(true)
    setError(null)
    try {
      const result = await startSignIn(digits)
      onSent(digits, result)
    } catch (err) {
      setError(messageFor(err, 'phoneNumber'))
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} noValidate>
      <div className="signin-icon">
        <Phone size={26} />
      </div>
      <h2 id="signin-title">سجّل دخولك</h2>
      <p className="signin-text">أدخل رقم جوالك وسنرسل لك رمز تحقق برسالة نصية.</p>

      <label className="signin-field">
        <span>رقم الجوال</span>
        <input
          className="signin-phone"
          dir="ltr"
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          autoFocus
          placeholder="05X XXX XXXX"
          maxLength={16}
          value={value}
          onChange={(e) => {
            setValue(e.target.value)
            setError(null)
          }}
        />
      </label>
      {error && <p className="signin-error">{error}</p>}

      <button type="submit" className="btn btn-primary signin-submit" disabled={busy}>
        {busy ? <Loader2 size={20} className="spin" /> : 'إرسال الرمز'}
      </button>
      <p className="signin-small">أرقام الجوال الإسرائيلية والفلسطينية (تبدأ بـ 05).</p>
    </form>
  )
}

/* ---------- Step 2: SMS code ---------- */
function CodeStep({ phone, onBack, onVerified }) {
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const [wait, setWait] = useState(60) // seconds until "resend" is allowed
  const [resent, setResent] = useState(false)

  // Count down for the resend button.
  useEffect(() => {
    if (wait <= 0) return
    const timer = setTimeout(() => setWait((w) => w - 1), 1000)
    return () => clearTimeout(timer)
  }, [wait])

  const submit = async (event) => {
    event?.preventDefault()
    const digits = code.replace(/\D/g, '')
    if (digits.length !== 6) {
      setError('الرمز مكوّن من 6 أرقام.')
      return
    }
    setBusy(true)
    setError(null)
    try {
      onVerified(await verifyCode(phone, digits))
    } catch (err) {
      setError(messageFor(err, 'code') ?? messageFor(err, 'phoneNumber'))
      setCode('')
      setBusy(false)
    }
  }

  const resend = async () => {
    setError(null)
    try {
      const result = await startSignIn(phone)
      setWait(result.resendAfterSeconds ?? 60)
      setResent(true)
    } catch (err) {
      setError(messageFor(err, 'phoneNumber'))
      const retry = err.status === 429 ? Number(err.retryAfterSeconds) : NaN
      if (retry > 0 && retry < 120) setWait(retry)
    }
  }

  return (
    <form onSubmit={submit} noValidate>
      <div className="signin-icon">
        <MessageSquareText size={26} />
      </div>
      <h2 id="signin-title">أدخل رمز التحقق</h2>
      <p className="signin-text">
        أرسلنا رمزاً من 6 أرقام إلى{' '}
        <bdi dir="ltr" className="signin-number">
          {prettyPhone(phone)}
        </bdi>
        {resent && ' مرة أخرى'}.
      </p>

      <label className="signin-field">
        <span className="sr-only">رمز التحقق</span>
        <input
          className="signin-code"
          dir="ltr"
          inputMode="numeric"
          autoComplete="one-time-code"
          autoFocus
          maxLength={7}
          placeholder="••••••"
          value={code}
          onChange={(e) => {
            setCode(e.target.value)
            setError(null)
          }}
        />
      </label>
      {error && <p className="signin-error">{error}</p>}

      <button type="submit" className="btn btn-primary signin-submit" disabled={busy}>
        {busy ? <Loader2 size={20} className="spin" /> : 'تأكيد'}
      </button>

      <div className="signin-links">
        <button type="button" onClick={onBack}>
          <ArrowRight size={16} /> تغيير الرقم
        </button>
        <button type="button" onClick={resend} disabled={wait > 0}>
          {wait > 0 ? `إعادة الإرسال بعد ${wait} ث` : 'إعادة إرسال الرمز'}
        </button>
      </div>
    </form>
  )
}

/* ---------- Step 3: name + address (new customers) ---------- */
function DetailsStep({ onDone, onRestart }) {
  const [name, setName] = useState('')
  const [address, setAddress] = useState('')
  const [busy, setBusy] = useState(false)
  const [errors, setErrors] = useState({})
  const [general, setGeneral] = useState(null)

  const submit = async (event) => {
    event.preventDefault()
    const found = {}
    if (!name.trim()) found.name = 'الاسم مطلوب.'
    if (!address.trim()) found.address = 'العنوان مطلوب.'
    setErrors(found)
    if (Object.keys(found).length) return

    setBusy(true)
    setGeneral(null)
    try {
      onDone(await register(name.trim(), address.trim()))
    } catch (err) {
      if (err.code === 'restart') {
        onRestart()
        return
      }
      setErrors(err.fieldErrors ?? {})
      if (!err.fieldErrors || !Object.keys(err.fieldErrors).length) setGeneral(err.message)
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} noValidate>
      <div className="signin-icon">
        <UserRound size={26} />
      </div>
      <h2 id="signin-title">أهلاً بك!</h2>
      <p className="signin-text">هذه أول مرة لك معنا. أخبرنا باسمك وعنوان التوصيل.</p>

      <label className="signin-field">
        <span>الاسم الكامل</span>
        <input autoFocus autoComplete="name" maxLength={100} value={name} onChange={(e) => setName(e.target.value)} />
      </label>
      {errors.name && <p className="signin-error">{errors.name}</p>}

      <label className="signin-field">
        <span>العنوان</span>
        <textarea
          rows={3}
          autoComplete="street-address"
          maxLength={300}
          placeholder="المدينة، الحي، الشارع، رقم البيت"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
        />
      </label>
      {errors.address && <p className="signin-error">{errors.address}</p>}
      {general && <p className="signin-error">{general}</p>}

      <button type="submit" className="btn btn-primary signin-submit" disabled={busy}>
        {busy ? <Loader2 size={20} className="spin" /> : 'متابعة'}
      </button>
    </form>
  )
}
