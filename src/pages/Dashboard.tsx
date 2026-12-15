import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { useI18n } from '../lib/i18n'
import { countUsage, listContent, listPlan, listProjects, listUsage } from '../lib/repo'
import type { ContentItem, PlanItem, Project, UsageRecord } from '../lib/types'
import { Icon } from '../components/Icons'
import { Badge, Empty, Spinner } from '../components/UI'
import { formatDateTime } from '../lib/utils'

const quick = [
  { to: '/app/writer', icon: 'pen', t: 'n.writer' },
  { to: '/app/templates', icon: 'layers', t: 'n.templates' },
  { to: '/app/images', icon: 'image', t: 'n.images' },
  { to: '/app/planner', icon: 'calendar', t: 'n.planner' },
]

export default function Dashboard() {
  const { user } = useAuth()
  const { t, locale } = useI18n()
  const [loading, setLoading] = useState(true)
  const [projects, setProjects] = useState<Project[]>([])
  const [content, setContent] = useState<ContentItem[]>([])
  const [plan, setPlan] = useState<PlanItem[]>([])
  const [usage, setUsage] = useState<UsageRecord[]>([])
  const [usageCount, setUsageCount] = useState(0)

  useEffect(() => {
    if (!user) return
    let alive = true
    void (async () => {
      const [p, c, pl, u, uc] = await Promise.all([
        listProjects(user.id),
        listContent(user.id),
        listPlan(user.id),
        listUsage(user.id, 8),
        countUsage(user.id),
      ])
      if (!alive) return
      setProjects(p)
      setContent(c)
      setPlan(pl)
      setUsage(u)
      setUsageCount(uc)
      setLoading(false)
    })()
    return () => {
      alive = false
    }
  }, [user])

  const stats = useMemo(
    () => [
      { label: 'd.projects', value: projects.length, icon: 'folder' },
      { label: 'd.content', value: content.length, icon: 'file' },
      { label: 'd.planned', value: plan.length, icon: 'calendar' },
      { label: 'd.usage', value: usageCount, icon: 'chart' },
    ],
    [projects, content, plan, usageCount],
  )

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Spinner className="h-7 w-7" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-black text-ink-100 sm:text-2xl">{t('d.welcome')}، {user?.name}</h1>
          <p className="mt-1 text-xs text-ink-500">{t('d.sub')}</p>
        </div>
        <Link to="/app/writer" className="btn-primary !py-2">
          <Icon name="plus" className="h-4 w-4" />
          {t('w.new')}
        </Link>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="stat-tile">
            <div className="flex items-center justify-between">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-soft text-brand-300">
                <Icon name={s.icon} className="h-4 w-4" />
              </span>
              <span className="font-display text-2xl font-bold text-ink-100">{s.value}</span>
            </div>
            <p className="text-[11px] font-bold text-ink-500">{t(s.label)}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="card p-5 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-black text-ink-100">{t('d.quick')}</h2>
            <Link to="/app/library" className="text-[11px] font-bold text-brand-300 hover:text-brand-400">{t('l.title')}</Link>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {quick.map((q) => (
              <Link key={q.to} to={q.to} className="card card-hover flex items-center gap-3 p-3">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-white/[0.06] text-brand-300">
                  <Icon name={q.icon} className="h-4 w-4" />
                </span>
                <span className="text-xs font-bold text-ink-100">{t(q.t)}</span>
                <Icon name="arrowRight" className="ms-auto h-4 w-4 text-ink-500 rtl:rotate-180" />
              </Link>
            ))}
          </div>
          <div className="mt-4 rounded-xl border border-white/10 bg-brand-soft p-3 text-[11px] leading-relaxed text-ink-400">
            <Icon name="sparkles" className="mb-1 h-3.5 w-3.5 text-brand-300" />
            {t('d.planD')}
          </div>
        </div>

        <div className="card p-5">
          <h2 className="mb-4 text-sm font-black text-ink-100">{t('d.recent')}</h2>
          {usage.length === 0 ? (
            <Empty icon="clock" title={t('d.empty')} />
          ) : (
            <ul className="space-y-3">
              {usage.map((u) => (
                <li key={u.id} className="flex items-start gap-3">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-400" />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-ink-200">{u.detail}</p>
                    <p className="text-[10px] text-ink-500">{formatDateTime(u.createdAt, locale)} · {u.kind}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-4 flex flex-wrap gap-1.5">
            <Badge tone="brand">{user?.role === 'admin' ? t('c.admin') : t('c.user')}</Badge>
            <Badge tone="muted">{t('c.free')}</Badge>
          </div>
        </div>
      </div>
    </div>
  )
}
