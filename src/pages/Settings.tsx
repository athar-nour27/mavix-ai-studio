import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { useI18n } from '../lib/i18n'
import { listContent, listPlan, listProjects } from '../lib/data'
import type { Locale } from '../lib/types'
import { Icon } from '../components/Icons'
import { Badge, useToast } from '../components/UI'
import { downloadText } from '../lib/image'
import { formatDate } from '../lib/utils'
import { loadImageFromFile, renderToCanvas } from '../lib/image'

async function makeAvatar(file: File): Promise<string> {
  const img = await loadImageFromFile(file)
  const side = Math.min(img.naturalWidth, img.naturalHeight)
  const canvas = document.createElement('canvas')
  canvas.width = 160
  canvas.height = 160
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('canvas-unavailable')
  ctx.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, 160, 160)
  return canvas.toDataURL('image/jpeg', 0.8)
}

export default function Settings() {
  const { user, updateProfile, changePassword, deleteAccount, logout } = useAuth()
  const { t, locale, setLocale } = useI18n()
  const toast = useToast()
  const navigate = useNavigate()
  const avatarRef = useRef<HTMLInputElement | null>(null)
  const [name, setName] = useState(user?.name ?? '')
  const [pass, setPass] = useState({ current: '', next: '', error: '' })
  const [busy, setBusy] = useState(false)

  const saveName = async () => {
    if (!name.trim()) return
    setBusy(true)
    await updateProfile({ name: name.trim() })
    setBusy(false)
    toast.push(t('c.saved'))
  }

  const onAvatar = async (file?: File) => {
    if (!file) return
    try {
      const url = await makeAvatar(file)
      await updateProfile({ avatarUrl: url })
      toast.push(t('c.saved'))
    } catch {
      toast.push(t('c.error'), 'err')
    }
  }

  const pickLanguage = async (l: Locale) => {
    setLocale(l)
    if (user) await updateProfile({ preferredLanguage: l })
  }

  const togglePref = async (key: 'productUpdates' | 'weeklyDigest') => {
    if (!user) return
    const prefs = { productUpdates: false, weeklyDigest: false, ...(user.prefs ?? {}) }
    await updateProfile({ prefs: { ...prefs, [key]: !prefs[key] } })
  }

  const submitPassword = async () => {
    setPass((p) => ({ ...p, error: '' }))
    try {
      await changePassword(pass.current, pass.next)
      setPass({ current: '', next: '', error: '' })
      toast.push(t('c.saved'))
    } catch (e) {
      const code = (e as Error).message
      setPass((p) => ({ ...p, error: code === 'weak' ? t('a.errWeak') : code === 'credentials' ? t('a.errOld') : t('c.error') }))
    }
  }

  const exportAll = async () => {
    if (!user) return
    const [projects, content, plan] = await Promise.all([listProjects(user.id), listContent(user.id), listPlan(user.id)])
    downloadText(
      JSON.stringify({ exportedAt: new Date().toISOString(), profile: { name: user.name, email: user.email, createdAt: user.createdAt }, projects, content, plan }, null, 2),
      `mavix-export-${Date.now()}.json`,
      'application/json',
    )
    toast.push(t('c.saved'))
  }

  const removeAccount = async () => {
    if (!window.confirm(t('st.deleteConfirm2'))) return
    await deleteAccount()
    navigate('/')
  }

  const prefs = { productUpdates: false, weeklyDigest: false, ...(user?.prefs ?? {}) }
  const langs: { id: Locale; label: string; dir: string }[] = [
    { id: 'ar', label: 'العربية', dir: 'RTL' },
    { id: 'en', label: 'English', dir: 'LTR' },
  ]

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-black text-ink-100 sm:text-2xl">{t('st.title')}</h1>
        <p className="mt-1 text-xs text-ink-500">{t('st.sub')}</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="card p-5">
          <h2 className="text-sm font-black text-ink-100">{t('st.profile')}</h2>
          <div className="mt-4 flex items-center gap-3">
            {user?.avatarUrl ? (
              <img src={user.avatarUrl} alt="avatar" className="h-14 w-14 rounded-xl object-cover" />
            ) : (
              <span className="grid h-14 w-14 place-items-center rounded-xl bg-brand-grad text-lg font-black text-white">{(user?.name ?? 'M').slice(0, 1).toUpperCase()}</span>
            )}
            <div className="flex flex-col gap-1.5">
              <button type="button" className="btn-ghost !px-2.5 !py-1.5 text-[11px]" onClick={() => avatarRef.current?.click()}>
                <Icon name="upload" className="h-3.5 w-3.5" />{t('st.upload')}
              </button>
              {user?.avatarUrl ? (
                <button type="button" className="text-[10px] font-bold text-ink-500 hover:text-rose-300" onClick={() => void updateProfile({ avatarUrl: undefined })}>{t('st.removePhoto')}</button>
              ) : null}
            </div>
            <input ref={avatarRef} type="file" accept="image/*" className="hidden" onChange={(e) => { void onAvatar(e.target.files?.[0]); e.target.value = '' }} />
          </div>
          <div className="mt-4 space-y-3">
            <label className="block">
              <span className="label">{t('c.name')}</span>
              <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
            </label>
            <label className="block">
              <span className="label">{t('c.email')}</span>
              <input className="input opacity-70" value={user?.email ?? ''} readOnly />
            </label>
            <div className="flex flex-wrap gap-2">
              <button type="button" className="btn-primary !py-2" onClick={saveName} disabled={busy}>{t('c.save')}</button>
              <Badge tone="muted">{t('st.regdate')}: {user ? formatDate(user.createdAt, locale) : '—'}</Badge>
              <Badge tone="brand">{t('st.plan')}: {t('d2.free')}</Badge>
            </div>
          </div>
        </div>

        <div className="card p-5">
          <h2 className="text-sm font-black text-ink-100">{t('st.lang')}</h2>
          <div className="mt-4 grid grid-cols-2 gap-2">
            {langs.map((l) => (
              <button key={l.id} type="button" onClick={() => void pickLanguage(l.id)} className={`rounded-xl border px-3 py-3 text-start transition ${locale === l.id ? 'border-brand-500/50 bg-brand-500/15' : 'border-white/10 bg-white/[0.03] hover:border-brand-500/30'}`}>
                <p className="text-xs font-bold text-ink-100">{l.label}</p>
                <p className="text-[10px] text-ink-500">{l.dir}</p>
              </button>
            ))}
          </div>

          <h2 className="mt-5 text-sm font-black text-ink-100">{t('st.prefs')}</h2>
          <div className="mt-3 space-y-2">
            {([['productUpdates', 'st.prefUpdates'], ['weeklyDigest', 'st.prefDigest']] as const).map(([key, label]) => (
              <label key={key} className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-[11px] font-bold text-ink-300">
                {t(label)}
                <input type="checkbox" className="h-4 w-4 accent-brand-500" checked={prefs[key]} onChange={() => void togglePref(key)} />
              </label>
            ))}
          </div>
        </div>

        <div className="card p-5">
          <h2 className="text-sm font-black text-ink-100">{t('st.changePass')}</h2>
          <div className="mt-3 space-y-3">
            <label className="block">
              <span className="label">{t('st.current')}</span>
              <input className="input" type="password" value={pass.current} onChange={(e) => setPass({ ...pass, current: e.target.value })} autoComplete="current-password" />
            </label>
            <label className="block">
              <span className="label">{t('st.newPass')}</span>
              <input className="input" type="password" value={pass.next} onChange={(e) => setPass({ ...pass, next: e.target.value })} autoComplete="new-password" />
            </label>
            {pass.error ? <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-[11px] font-bold text-rose-300">{pass.error}</p> : null}
            <button type="button" className="btn-primary !py-2" onClick={submitPassword}>{t('st.updatePass')}</button>
            <p className="text-[10px] leading-relaxed text-ink-500">{t('st.securityNote')}</p>
          </div>
        </div>

        <div className="card p-5">
          <h2 className="text-sm font-black text-ink-100">{t('st.data')}</h2>
          <p className="mt-1 text-[11px] text-ink-500">{t('st.exportNote')}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" className="btn-ghost !py-2" onClick={exportAll}><Icon name="download" className="h-4 w-4" />{t('st.export')}</button>
            <button type="button" className="btn-ghost !py-2" onClick={() => void logout()}><Icon name="logout" className="h-4 w-4" />{t('c.logout')}</button>
          </div>
          <div className="mt-5 rounded-xl border border-rose-500/25 bg-rose-500/5 p-3">
            <p className="text-[11px] font-bold text-rose-200">{t('st.deleteAccount')}</p>
            <p className="mt-1 text-[10px] leading-relaxed text-ink-500">{t('st.deleteConfirm2')}</p>
            <button type="button" className="btn-danger mt-2 !py-1.5 text-[11px]" onClick={removeAccount}><Icon name="trash" className="h-3.5 w-3.5" />{t('st.deleteAccount')}</button>
          </div>
          <p className="mt-3 text-[10px] leading-relaxed text-ink-500">{t('st.storageNote')}</p>
        </div>
      </div>
    </div>
  )
}
