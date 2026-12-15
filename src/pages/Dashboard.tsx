import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { useI18n } from '../lib/i18n'
import { countUsage, listContent, listFavorites, listPlan, listProjects, listUsage } from '../lib/repo'
import type { ContentItem, Favorite, PlanItem, Project, UsageRecord } from '../lib/types'
import { Icon } from '../components/Icons'
import { Badge, Empty, Spinner } from '../components/UI'
import { formatDate, formatDateTime } from '../lib/utils'

const tools = [
  { id: 'writer', to: '/app/writer', icon: 'pen', label: 'n.writer' },
  { id: 'design', to: '/app/templates', icon: 'layers', label: 'n.design' },
  { id: 'images', to: '/app/images', icon: 'image', label: 'n.images' },
  { id: 'planner', to: '/app/planner', icon: 'calendar', label: 'n.planner' },
]

export default function Dashboard() {
  const { user } = useAuth()
  const { t, locale } = useI18n()
  const [loading, setLoading] = useState(true)
  const [projects, setProjects] = useState<Project[]>([])
  const [content, setContent] = useState<ContentItem[]>([])
  const [plan, setPlan] = useState<PlanItem[]>([])
  const [usage, setUsage] = useState<UsageRecord[]>([])
  const [favs, setFavs] = useState<Favorite[]>([])
  const [usageTotal, setUsageTotal] = useState(0)

  useEffect(() => {
    if (!user) return
    let alive = true
    void (async () => {
      const [p, c, pl, u, f, ut] = await Promise.all([
        listProjects(user.id),
        listContent(user.id),
        listPlan(user.id),
        listUsage(user.id, 6),
        listFavorites(user.id),
        countUsage(user.id),
      ])
      if (!alive) return
      setProjects(p)
      setContent(c)
      setPlan(pl)
      setUsage(u)
      setFavs(f)
      setUsageTotal(ut)
      setLoading(false)
    })()
    return () => {
      alive = false
    }
  }, [user])

  const favTools = useMemo(() => tools.filter((tool) => favs.some((f) => f.itemType === 'tool' && f.itemId === tool.id)), [favs])
  const firstName = (user?.name ?? '').split(' ')[0]

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Spinner className="h-7 w-7" />
      </div>
    )
  }

  const stats = [
    { label: 'd.projects', value: projects.length, icon: 'folder', to: '/app/projects' },
    { label: 'd.content', value: content.length, icon: 'file', to: '/app/projects' },
    { label: 'd.planned', value: plan.length, icon: 'calendar', to: '/app/planner' },
    { label: 'd.usage', value: usageTotal, icon: 'chart', to: '/app/usage' },
  ]

  return (
    <div className="space-y-6">
      <div className="card relative overflow-hidden p-5 sm:p-6">
        <div className="pointer-events-none absolute -end-16 -top-16 h-48 w-48 rounded-full bg-brand-500/20 blur-3xl" />
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-xl font-black text-ink-100 sm:text-2xl">{t('d.welcome')}، {firstName}</h1>
            <p className="mt-1 text-xs text-ink-500">{t('d.sub')}</p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Badge tone="brand"><Icon name="crown" className="h-3 w-3" />{t('d2.free')}</Badge>
              <Badge tone="muted"><Icon name="clock" className="h-3 w-3" />{t('d2.regdate')}: {user ? formatDate(user.createdAt, locale) : '—'}</Badge>
            </div>
          </div>
          <Link to="/app/projects" className="btn-primary !py-2">
            <Icon name="plus" className="h-4 w-4" />
            {t('pj.new')}
          </Link>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <Link key={s.label} to={s.to} className="stat-tile card-hover">
            <div className="flex items-center justify-between">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-soft text-brand-300">
                <Icon name={s.icon} className="h-4 w-4" />
              </span>
              <span className="font-display text-2xl font-bold text-ink-100">{s.value}</span>
            </div>
            <p className="text-[11px] font-bold text-ink-500">{t(s.label)}</p>
          </Link>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="card p-5 lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-black text-ink-100">{t('d.quick')}</h2>
            <Link to="/app/projects" className="text-[11px] font-bold text-brand-300 hover:text-brand-400">{t('d2.viewAll')}</Link>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {tools.map((tool) => (
              <Link key={tool.id} to={tool.to} className="card card-hover flex items-center gap-3 p-3">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-white/[0.06] text-brand-300">
                  <Icon name={tool.icon} className="h-4 w-4" />
                </span>
                <span className="text-xs font-bold text-ink-100">{t(tool.label)}</span>
                <Icon name="arrowRight" className="ms-auto h-4 w-4 text-ink-500 rtl:rotate-180" />
              </Link>
            ))}
          </div>

          <h2 className="mb-3 mt-5 text-sm font-black text-ink-100">{t('d2.recentProjects')}</h2>
          {projects.length === 0 ? (
            <Empty icon="folder" title={t('d2.noProjects')} />
          ) : (
            <div className="space-y-2">
              {projects.slice(0, 4).map((p) => (
                <Link key={p.id} to="/app/projects" className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-2.5 hover:border-brand-500/40">
                  <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-500/15 text-brand-300"><Icon name="folder" className="h-4 w-4" /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[11px] font-bold text-ink-100">{p.name}</span>
                    <span className="block text-[10px] text-ink-500">{t(`cat.${p.category}`)} · {formatDate(p.updatedAt, locale)}</span>
                  </span>
                  {p.favorite ? <Icon name="star" className="h-3.5 w-3.5 text-amber-300" /> : null}
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="card p-5">
            <h2 className="mb-3 text-sm font-black text-ink-100">{t('d2.favTools')}</h2>
            {favTools.length === 0 ? (
              <p className="rounded-lg border border-dashed border-white/10 p-3 text-[11px] text-ink-500">{t('d2.noFav')}</p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {favTools.map((tool) => (
                  <Link key={tool.id} to={tool.to} className="chip hover:border-brand-500/40">
                    <Icon name={tool.icon} className="h-3 w-3" />{t(tool.label)}
                  </Link>
                ))}
              </div>
            )}
            <Link to="/app/favorites" className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-brand-300 hover:text-brand-400">
              {t('fv.title')}<Icon name="arrowRight" className="h-3 w-3 rtl:rotate-180" />
            </Link>
          </div>

          <div className="card p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-black text-ink-100">{t('d.recent')}</h2>
              <Link to="/app/usage" className="text-[10px] font-bold text-brand-300 hover:text-brand-400">{t('d2.viewAll')}</Link>
            </div>
            {usage.length === 0 ? (
              <Empty icon="clock" title={t('d.empty')} />
            ) : (
              <ul className="space-y-3">
                {usage.map((u) => (
                  <li key={u.id} className="flex items-start gap-2.5">
                    <span className={`mt-1 h-1.5 w-1.5 shrink-0 rounded-full ${u.status === 'error' ? 'bg-rose-400' : 'bg-brand-400'}`} />
                    <div className="min-w-0">
                      <p className="truncate text-[11px] font-bold text-ink-200">{u.detail}</p>
                      <p className="text-[10px] text-ink-500">{formatDateTime(u.createdAt, locale)}</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
