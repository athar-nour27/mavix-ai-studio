import { useEffect, useMemo, useState } from 'react'
import { useAuth } from '../lib/auth'
import { useI18n } from '../lib/i18n'
import { listProjects, listUsage } from '../lib/repo'
import type { Project, UsageRecord } from '../lib/types'
import { Icon } from '../components/Icons'
import { Badge, Empty, Spinner } from '../components/UI'
import { formatDateTime } from '../lib/utils'

export default function UsageHistory() {
  const { user } = useAuth()
  const { t, locale } = useI18n()
  const [rows, setRows] = useState<UsageRecord[]>([])
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [kind, setKind] = useState('all')

  useEffect(() => {
    if (!user) return
    void (async () => {
      const [u, p] = await Promise.all([listUsage(user.id, 200), listProjects(user.id)])
      setRows(u)
      setProjects(p)
      setLoading(false)
    })()
  }, [user])

  const kinds = useMemo(() => ['all', ...Array.from(new Set(rows.map((r) => r.kind)))], [rows])
  const filtered = kind === 'all' ? rows : rows.filter((r) => r.kind === kind)
  const projectName = (id?: string) => projects.find((p) => p.id === id)?.name ?? '—'

  if (loading) return <div className="flex h-64 items-center justify-center"><Spinner className="h-7 w-7" /></div>

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-black text-ink-100 sm:text-2xl">{t('us.title')}</h1>
        <p className="mt-1 text-xs text-ink-500">{t('us.sub')}</p>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {kinds.map((k) => (
          <button key={k} type="button" onClick={() => setKind(k)} className={`rounded-full border px-3 py-1 text-[11px] font-bold transition ${kind === k ? 'border-brand-500/50 bg-brand-500/15 text-ink-100' : 'border-white/10 bg-white/[0.03] text-ink-400 hover:text-ink-200'}`}>
            {k === 'all' ? t('c.all') : k}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <Empty icon="clock" title={t('us.empty')} />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[42rem] text-start text-[11px]">
            <thead className="border-b border-white/10 text-ink-500">
              <tr>
                {['us.tool', 'd.recent', 'us.project', 'us.status', 'us.credits', 'us.date'].map((h) => (
                  <th key={h} className="px-3 py-2.5 text-start font-bold">{t(h)}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filtered.map((r) => (
                <tr key={r.id} className="text-ink-300">
                  <td className="px-3 py-2.5 font-bold text-ink-100">{r.tool ?? r.kind}</td>
                  <td className="px-3 py-2.5">{r.detail}</td>
                  <td className="px-3 py-2.5">{r.projectId ? projectName(r.projectId) : '—'}</td>
                  <td className="px-3 py-2.5">
                    <Badge tone={r.status === 'error' ? 'rose' : 'green'}>{r.status === 'error' ? t('us.error') : t('us.success')}</Badge>
                  </td>
                  <td className="px-3 py-2.5">{r.credits ?? 0}</td>
                  <td className="px-3 py-2.5 text-ink-500">{formatDateTime(r.createdAt, locale)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="flex items-start gap-2 rounded-xl border border-white/10 bg-navy-950/40 p-3 text-[10px] leading-relaxed text-ink-500">
        <Icon name="alert" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-300" />
        {t('st.storageNote')}
      </p>
    </div>
  )
}
