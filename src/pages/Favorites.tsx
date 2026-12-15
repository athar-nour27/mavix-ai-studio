import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { useI18n } from '../lib/i18n'
import { listFavorites, listProjects, toggleFavorite, updateProject } from '../lib/data'
import type { Favorite, Project } from '../lib/types'
import { Icon } from '../components/Icons'
import { Empty, useToast } from '../components/UI'
import { formatDate } from '../lib/utils'

const tools = [
  { id: 'writer', to: '/app/writer', icon: 'pen', label: 'n.writer' },
  { id: 'design', to: '/app/templates', icon: 'layers', label: 'n.design' },
  { id: 'images', to: '/app/images', icon: 'image', label: 'n.images' },
  { id: 'planner', to: '/app/planner', icon: 'calendar', label: 'n.planner' },
]

export default function Favorites() {
  const { user } = useAuth()
  const { t, locale } = useI18n()
  const toast = useToast()
  const [favs, setFavs] = useState<Favorite[]>([])
  const [projects, setProjects] = useState<Project[]>([])

  const load = async () => {
    if (!user) return
    const [f, p] = await Promise.all([listFavorites(user.id), listProjects(user.id)])
    setFavs(f)
    setProjects(p)
  }

  useEffect(() => {
    void load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user])

  const toolFavs = favs.filter((f) => f.itemType === 'tool')
  const projectFavs = projects.filter((p) => p.favorite)

  const toggleTool = async (id: string) => {
    if (!user) return
    await toggleFavorite(user.id, 'tool', id)
    await load()
    toast.push(t('c.saved'))
  }

  const unfavProject = async (p: Project) => {
    if (!user) return
    await toggleFavorite(user.id, 'project', p.id)
    await updateProject(user.id, p.id, { favorite: false })
    await load()
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-black text-ink-100 sm:text-2xl">{t('fv.title')}</h1>
        <p className="mt-1 text-xs text-ink-500">{t('fv.sub')}</p>
      </div>

      <section>
        <h2 className="mb-3 text-sm font-black text-ink-100">{t('fv.tools')}</h2>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {tools.map((tool) => {
            const active = toolFavs.some((f) => f.itemId === tool.id)
            return (
              <div key={tool.id} className="card flex items-center gap-2 p-3">
                <Link to={tool.to} className="flex min-w-0 flex-1 items-center gap-2">
                  <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-soft text-brand-300"><Icon name={tool.icon} className="h-4 w-4" /></span>
                  <span className="truncate text-[11px] font-bold text-ink-100">{t(tool.label)}</span>
                </Link>
                <button type="button" onClick={() => toggleTool(tool.id)} className="rounded-lg p-1.5 hover:bg-white/5" aria-label={active ? t('fv.remove') : t('fv.add')}>
                  <Icon name="star" className={`h-4 w-4 ${active ? 'text-amber-300' : 'text-ink-500'}`} />
                </button>
              </div>
            )
          })}
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-sm font-black text-ink-100">{t('fv.projects')}</h2>
        {projectFavs.length === 0 ? (
          <Empty icon="star" title={t('fv.empty')} />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {projectFavs.map((p) => (
              <div key={p.id} className="card flex items-center gap-3 p-3.5">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-amber-500/10 text-amber-300"><Icon name="folder" className="h-4 w-4" /></span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold text-ink-100">{p.name}</p>
                  <p className="text-[10px] text-ink-500">{t(`cat.${p.category}`)} · {formatDate(p.updatedAt, locale)}</p>
                </div>
                <button type="button" onClick={() => unfavProject(p)} className="rounded-lg p-1.5 text-amber-300 hover:bg-white/5" aria-label={t('pj.unfav')}>
                  <Icon name="star" className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
