import { useState } from 'react'
import { useAuth } from '../lib/auth'
import { useI18n } from '../lib/i18n'
import { deleteContent, deletePlan, deleteProject, listContent, listPlan, listProjects, logUsage } from '../lib/repo'
import type { Locale } from '../lib/types'
import { Icon } from '../components/Icons'
import { useToast } from '../components/UI'
import { downloadText } from '../lib/image'

export default function Settings() {
  const { user, updateProfile, logout } = useAuth()
  const { t, locale, setLocale } = useI18n()
  const toast = useToast()
  const [name, setName] = useState(user?.name ?? '')
  const [busy, setBusy] = useState(false)

  const saveName = async () => {
    if (!name.trim()) return
    setBusy(true)
    await updateProfile({ name: name.trim() })
    setBusy(false)
    toast.push(t('c.saved'))
  }

  const exportAll = async () => {
    if (!user) return
    const [projects, content, plan] = await Promise.all([listProjects(user.id), listContent(user.id), listPlan(user.id)])
    const payload = { exportedAt: new Date().toISOString(), profile: { name: user.name, email: user.email }, projects, content, plan }
    downloadText(JSON.stringify(payload, null, 2), `mavix-export-${Date.now()}.json`, 'application/json')
    await logUsage(user.id, 'export', 'JSON export')
    toast.push(t('c.saved'))
  }

  const wipe = async () => {
    if (!user) return
    if (!window.confirm(t('st.wipeConfirm'))) return
    const [projects, content, plan] = await Promise.all([listProjects(user.id), listContent(user.id), listPlan(user.id)])
    await Promise.all([
      ...projects.map((p) => deleteProject(user.id, p.id)),
      ...content.map((c) => deleteContent(user.id, c.id)),
      ...plan.map((p) => deletePlan(user.id, p.id)),
    ])
    toast.push(t('c.saved'))
  }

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
          <div className="mt-4 space-y-3">
            <label className="block">
              <span className="label">{t('c.name')}</span>
              <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
            </label>
            <label className="block">
              <span className="label">{t('c.email')}</span>
              <input className="input opacity-70" value={user?.email ?? ''} readOnly />
            </label>
            <button type="button" className="btn-primary !py-2" onClick={saveName} disabled={busy}>{t('c.save')}</button>
          </div>
        </div>

        <div className="card p-5">
          <h2 className="text-sm font-black text-ink-100">{t('st.lang')}</h2>
          <div className="mt-4 grid grid-cols-2 gap-2">
            {langs.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => setLocale(l.id)}
                className={`rounded-xl border px-3 py-3 text-start transition ${locale === l.id ? 'border-brand-500/50 bg-brand-500/15' : 'border-white/10 bg-white/[0.03] hover:border-brand-500/30'}`}
              >
                <p className="text-xs font-bold text-ink-100">{l.label}</p>
                <p className="text-[10px] text-ink-500">{l.dir}</p>
              </button>
            ))}
          </div>
          <div className="mt-4 rounded-xl border border-white/10 bg-navy-950/40 p-3 text-[10px] leading-relaxed text-ink-500">
            <Icon name="globe" className="mb-1 h-3.5 w-3.5 text-brand-300" />
            {t('st.lang')} — RTL / LTR
          </div>
        </div>

        <div className="card p-5">
          <h2 className="text-sm font-black text-ink-100">{t('st.data')}</h2>
          <p className="mt-1 text-[11px] text-ink-500">{t('st.exportNote')}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" className="btn-ghost !py-2" onClick={exportAll}>
              <Icon name="download" className="h-4 w-4" />
              {t('st.export')}
            </button>
            <button type="button" className="btn-danger !py-2" onClick={wipe}>
              <Icon name="trash" className="h-4 w-4" />
              {t('st.wipe')}
            </button>
          </div>
        </div>

        <div className="card p-5">
          <h2 className="text-sm font-black text-ink-100">{t('st.security')}</h2>
          <p className="mt-2 text-[11px] leading-relaxed text-ink-400">{t('st.securityNote')}</p>
          <p className="mt-2 text-[11px] leading-relaxed text-ink-500">{t('st.storageNote')}</p>
          <button type="button" className="btn-ghost mt-4 !py-2" onClick={() => void logout()}>
            <Icon name="logout" className="h-4 w-4" />
            {t('c.logout')}
          </button>
        </div>
      </div>
    </div>
  )
}
