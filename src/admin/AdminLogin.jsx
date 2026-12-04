/*
 * AdminLogin.jsx — /admin/login : signing in to the admin portal.
 *
 *   1. "password"  username + password
 *   2. "code"      6-digit code from the authenticator app (or a recovery code)
 *   first login only:
 *   2. "setup"     scan the QR code with the app, type the first code
 *   3. "recovery"  save the 10 recovery codes (shown once), then continue
 *
 * Admin accounts are created on the server: `dotnet run -- create-admin <username>`.
 */
import { useEffect, useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import QRCode from 'qrcode'
import { AlertCircle, Copy, KeyRound, Loader2, LockKeyhole, ShieldCheck, Smartphone } from 'lucide-react'
import {
  ME_QUERY_KEY,
  adminLogin,
  adminTwoFactor,
  confirmTwoFactorSetup,
  getTwoFactorSetup,
  useMe,
} from '../api/auth'

export default function AdminLogin() {
  const me = useMe()
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const location = useLocation()
  const [step, setStep] = useState(null) // null = decide from "me" below
  const [recoveryCodes, setRecoveryCodes] = useState([])

  // Where to go after signing in (the page that sent us here, or the dashboard).
  const goTo = location.state?.from ?? '/admin'

  const finish = async () => {
    await queryClient.invalidateQueries({ queryKey: ME_QUERY_KEY })
    navigate(goTo, { replace: true })
  }

  if (me.isLoading) return <LoginShell><Loading /></LoginShell>

  // Already signed in as admin → straight in (unless we're showing the recovery codes).
  if (me.data?.isAdmin && step !== 'recovery') return <Navigate to={goTo} replace />

  // Signed in with the password earlier but 2FA was never set up → continue the setup.
  const currentStep = step ?? (me.data?.needsTwoFactorSetup ? 'setup' : 'password')

  return (
    <LoginShell>
      {currentStep === 'password' && (
        <PasswordStep onNext={(status) => setStep(status === 'setup' ? 'setup' : 'code')} />
      )}
      {currentStep === 'code' && <CodeStep onDone={finish} onRestart={() => setStep('password')} />}
      {currentStep === 'setup' && (
        <SetupStep
          onDone={(codes) => {
            setRecoveryCodes(codes)
            setStep('recovery')
          }}
        />
      )}
      {currentStep === 'recovery' && <RecoveryCodesStep codes={recoveryCodes} onDone={finish} />}
    </LoginShell>
  )
}

/* ------------------------------------------------------------------ */

/** The centered card around every step. */
function LoginShell({ children }) {
  return (
    <div className="admin admin-login" dir="ltr" lang="en">
      <div className="admin-login-card">
        <div className="admin-login-brand">
          <img src="/images/logo.jpg" alt="" width="44" height="44" />
          <div>
            <strong>Sweet Sauna</strong>
            <span>Admin</span>
          </div>
        </div>
        {children}
      </div>
      <p className="admin-login-footer">
        <LockKeyhole size={14} /> Authorized staff only. Sign-ins are logged.
      </p>
    </div>
  )
}

function Loading() {
  return (
    <div className="admin-login-loading">
      <Loader2 size={28} className="admin-spin" />
    </div>
  )
}

function ErrorBox({ message }) {
  if (!message) return null
  return (
    <div className="admin-alert" role="alert">
      <AlertCircle size={18} /> {message}
    </div>
  )
}

/* ---------- Step 1: username + password ---------- */
function PasswordStep({ onNext }) {
  const [userName, setUserName] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  const submit = async (event) => {
    event.preventDefault()
    if (!userName.trim() || !password) {
      setError('Enter your username and password.')
      return
    }
    setBusy(true)
    setError(null)
    try {
      const result = await adminLogin(userName.trim(), password)
      onNext(result.status)
    } catch (err) {
      setError(err.status === 429 ? 'Too many attempts. Wait a minute and try again.' : err.message)
      setPassword('')
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} noValidate>
      <h1>Sign in</h1>
      <p className="admin-muted">Use your admin account.</p>
      <ErrorBox message={error} />

      <label className="admin-login-field">
        <span>Username</span>
        <input autoFocus autoComplete="username" value={userName} onChange={(e) => setUserName(e.target.value)} />
      </label>
      <label className="admin-login-field">
        <span>Password</span>
        <input
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </label>

      <button type="submit" className="admin-btn admin-login-submit" disabled={busy}>
        {busy ? 'Checking…' : 'Continue'}
      </button>
    </form>
  )
}

/* ---------- Step 2: 6-digit code (or recovery code) ---------- */
function CodeStep({ onDone, onRestart }) {
  const [useRecovery, setUseRecovery] = useState(false)
  const [value, setValue] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  const submit = async (event) => {
    event.preventDefault()
    if (!value.trim()) return
    setBusy(true)
    setError(null)
    try {
      await adminTwoFactor(useRecovery ? { recoveryCode: value } : { code: value })
      await onDone()
    } catch (err) {
      setError(err.status === 429 ? 'Too many attempts. Wait a minute and try again.' : err.message)
      setValue('')
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} noValidate>
      <div className="admin-login-icon">{useRecovery ? <KeyRound size={26} /> : <Smartphone size={26} />}</div>
      <h1>{useRecovery ? 'Use a recovery code' : 'Enter your code'}</h1>
      <p className="admin-muted">
        {useRecovery
          ? 'Type one of the recovery codes you saved. Each code works only once.'
          : 'Open your authenticator app and type the 6-digit code for Sweet Sauna.'}
      </p>
      <ErrorBox message={error} />

      <label className="admin-login-field">
        <span>{useRecovery ? 'Recovery code' : '6-digit code'}</span>
        <input
          key={useRecovery ? 'recovery' : 'code'}
          autoFocus
          className={useRecovery ? undefined : 'admin-code-input'}
          inputMode={useRecovery ? 'text' : 'numeric'}
          autoComplete="one-time-code"
          maxLength={useRecovery ? 20 : 7}
          placeholder={useRecovery ? 'xxxxx-xxxxx' : '123 456'}
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />
      </label>

      <button type="submit" className="admin-btn admin-login-submit" disabled={busy || !value.trim()}>
        {busy ? 'Checking…' : 'Sign in'}
      </button>

      <div className="admin-login-links">
        <button
          type="button"
          className="admin-link"
          onClick={() => {
            setUseRecovery((v) => !v)
            setValue('')
            setError(null)
          }}
        >
          {useRecovery ? 'Use the app code instead' : 'Lost your phone? Use a recovery code'}
        </button>
        <button type="button" className="admin-link" onClick={onRestart}>
          Start over
        </button>
      </div>
    </form>
  )
}

/* ---------- First login: set up the authenticator app ---------- */
function SetupStep({ onDone }) {
  const [setup, setSetup] = useState(null) // { key, uri }
  const [qr, setQr] = useState(null) // QR image (data URL)
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  // Get the secret from the backend and turn it into a QR code.
  useEffect(() => {
    let cancelled = false
    getTwoFactorSetup()
      .then(async (data) => {
        const image = await QRCode.toDataURL(data.uri, { width: 220, margin: 1 })
        if (!cancelled) {
          setSetup(data)
          setQr(image)
        }
      })
      .catch((err) => !cancelled && setError(err.message))
    return () => {
      cancelled = true
    }
  }, [])

  const submit = async (event) => {
    event.preventDefault()
    if (!code.trim()) return
    setBusy(true)
    setError(null)
    try {
      const result = await confirmTwoFactorSetup(code)
      onDone(result.recoveryCodes)
    } catch (err) {
      setError(err.status === 429 ? 'Too many attempts. Wait a minute and try again.' : err.message)
      setCode('')
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} noValidate>
      <div className="admin-login-icon">
        <ShieldCheck size={26} />
      </div>
      <h1>Set up two-step sign-in</h1>
      <p className="admin-muted">Required for admins. You'll do this only once.</p>
      <ErrorBox message={error} />

      <ol className="admin-setup-steps">
        <li>
          Install <strong>Google Authenticator</strong> or <strong>Microsoft Authenticator</strong> on your phone.
        </li>
        <li>In the app, add an account and scan this QR code:</li>
      </ol>

      <div className="admin-qr">
        {qr ? <img src={qr} alt="QR code for the authenticator app" width="220" height="220" /> : <Loading />}
      </div>
      {setup && (
        <p className="admin-help admin-setup-key">
          Can't scan? Type this key instead: <code>{setup.key}</code>
        </p>
      )}

      <ol className="admin-setup-steps" start={3}>
        <li>Type the 6-digit code the app shows:</li>
      </ol>
      <label className="admin-login-field">
        <span className="sr-only">6-digit code</span>
        <input
          className="admin-code-input"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={7}
          placeholder="123 456"
          value={code}
          onChange={(e) => setCode(e.target.value)}
        />
      </label>

      <button type="submit" className="admin-btn admin-login-submit" disabled={busy || !code.trim() || !setup}>
        {busy ? 'Checking…' : 'Turn on two-step sign-in'}
      </button>
    </form>
  )
}

/* ---------- First login: save the recovery codes ---------- */
function RecoveryCodesStep({ codes, onDone }) {
  const [saved, setSaved] = useState(false)
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    await navigator.clipboard.writeText(codes.join('\n'))
    setCopied(true)
  }

  return (
    <div>
      <div className="admin-login-icon admin-login-icon-green">
        <ShieldCheck size={26} />
      </div>
      <h1>Save your recovery codes</h1>
      <p className="admin-muted">
        If you lose your phone, each of these codes lets you sign in once. They won't be shown again — store them
        somewhere safe (a password manager or printed on paper).
      </p>

      <ul className="admin-recovery-codes">
        {codes.map((code) => (
          <li key={code}>
            <code>{code}</code>
          </li>
        ))}
      </ul>

      <button type="button" className="admin-btn admin-btn-ghost admin-btn-sm" onClick={copy}>
        <Copy size={15} /> {copied ? 'Copied' : 'Copy all'}
      </button>

      <label className="admin-check admin-recovery-confirm">
        <input type="checkbox" checked={saved} onChange={(e) => setSaved(e.target.checked)} />
        <span>I saved my recovery codes</span>
      </label>

      <button type="button" className="admin-btn admin-login-submit" disabled={!saved} onClick={onDone}>
        Continue to the admin portal
      </button>
    </div>
  )
}
