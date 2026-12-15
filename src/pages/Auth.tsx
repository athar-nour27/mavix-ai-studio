import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { useI18n } from '../lib/i18n'
import { Icon } from '../components/Icons'
import { Logo } from '../components/Logo'
import { Spinner } from '../components/UI'

function Shell({ children, title, sub }: { children: React.ReactNode; title: string; sub: string }) {
  const { t, toggle, locale } = useI18n()
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10">
      <div className="pointer-events-none absolute inset-0 grid-lines opacity-30" />
      <div className="pointer-events-none absolute -top-24 end-1/4 h-80 w-80 rounded-full bg-brand-500/25 blur-[110px]" />
      <div className="relative w-full max-w-md">
        <div className="mb-6 flex items-center justify-between">
          <Link to="/"><Logo /></Link>
          <button type="button" onClick={toggle} className="btn-ghost !px-3 !py-2">
            <Icon name="globe" className="h-4 w-4" />
            <span className="text-xs font-bold">{locale === 'ar' ? 'EN' : 'ع'}</span>
          </button>
        </div>
        <div className="card p-6 sm:p-8">
          <h1 className="text-xl font-black text-ink-100">{title}</h1>
          <p className="mt-1 text-xs text-ink-500">{sub}</p>
          <div className="mt-6">{children}</div>
        </div>
        <p className="mt-4 flex items-start gap-2 text-[11px] leading-relaxed text-ink-500">
          <Icon name="lock" className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          {t('a.local')}
        </p>
      </div>
    </div>
  )
}

export function Login() {
  const { t } = useI18n()
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(true)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      await login(email, password, remember)
      navigate('/app/dashboard')
    } catch (err) {
      const code = (err as Error).message
      setError(code === 'email' ? t('a.errEmail') : code === 'credentials' ? t('a.errCred') : t('c.error'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Shell title={t('a.loginT')} sub={t('a.loginS')}>
      <form onSubmit={submit} className="space-y-4">
        <label className="block">
          <span className="label">{t('c.email')}</span>
          <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder={t('a.namePh').replace('اسمك', 'you@example.com')} autoComplete="email" required />
        </label>
        <label className="block">
          <span className="label">{t('c.password')}</span>
          <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" autoComplete="current-password" required />
        </label>
        <label className="flex items-center gap-2 text-[11px] font-bold text-ink-400">
          <input type="checkbox" className="h-4 w-4 accent-brand-500" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
          {t('a.remember')}
        </label>
        {error ? <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-bold text-rose-300">{error}</p> : null}
        <button type="submit" className="btn-primary w-full" disabled={busy}>
          {busy ? <Spinner className="h-4 w-4" /> : <Icon name="logout" className="h-4 w-4" />}
          {t('c.login')}
        </button>
        <p className="rounded-lg border border-white/10 bg-navy-950/40 p-2 text-[10px] leading-relaxed text-ink-500">
          {t('a.forgot')} {t('a.forgotNote')}
        </p>
      </form>
      <p className="mt-5 text-center text-xs text-ink-500">
        {t('a.no')}{' '}
        <Link to="/register" className="font-bold text-brand-300 hover:text-brand-400">{t('c.register')}</Link>
      </p>
    </Shell>
  )
}

export function Register() {
  const { t } = useI18n()
  const { register } = useAuth()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [terms, setTerms] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (password !== confirm) {
      setError(t('a.errMatch'))
      return
    }
    if (!terms) {
      setError(t('a.errTerms'))
      return
    }
    setBusy(true)
    try {
      await register(name, email, password)
      navigate('/app/dashboard')
    } catch (err) {
      const code = (err as Error).message
      const map: Record<string, string> = { name: 'a.errName', email: 'a.errEmail', weak: 'a.errWeak', exists: 'a.errExists' }
      setError(t(map[code] ?? 'c.error'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Shell title={t('a.regT')} sub={t('a.regS')}>
      <form onSubmit={submit} className="space-y-4">
        <label className="block">
          <span className="label">{t('c.name')}</span>
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder={t('a.namePh')} autoComplete="name" required />
        </label>
        <label className="block">
          <span className="label">{t('c.email')}</span>
          <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" required />
        </label>
        <label className="block">
          <span className="label">{t('c.password')}</span>
          <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder={t('a.passPh')} autoComplete="new-password" required minLength={8} />
        </label>
        <label className="block">
          <span className="label">{t('a.confirm')}</span>
          <input className="input" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder={t('a.passPh')} autoComplete="new-password" required minLength={8} />
        </label>
        <label className="flex items-start gap-2 text-[11px] font-bold leading-relaxed text-ink-400">
          <input type="checkbox" className="mt-0.5 h-4 w-4 accent-brand-500" checked={terms} onChange={(e) => setTerms(e.target.checked)} />
          {t('a.terms')}
        </label>
        {error ? <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-bold text-rose-300">{error}</p> : null}
        <button type="submit" className="btn-primary w-full" disabled={busy}>
          {busy ? <Spinner className="h-4 w-4" /> : <Icon name="sparkles" className="h-4 w-4" />}
          {t('c.register')}
        </button>
        <p className="text-center text-[11px] text-ink-500">{t('a.firstAdmin')}</p>
      </form>
      <p className="mt-4 text-center text-xs text-ink-500">
        {t('a.have')}{' '}
        <Link to="/login" className="font-bold text-brand-300 hover:text-brand-400">{t('c.login')}</Link>
      </p>
    </Shell>
  )
}
