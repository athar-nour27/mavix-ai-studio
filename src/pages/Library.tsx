import { useEffect, useMemo, useState } from 'react'
import { useAuth } from '../lib/auth'
import { useI18n } from '../lib/i18n'
import { createProject, deleteContent, deleteProject, listContent, listProjects, logUsage, updateProject } from '../lib/repo'
import type { ContentItem, Project } from '../lib/types'
import { Icon } from '../components/Icons'
import { Badge, Empty, Modal, useToast } from '../components/UI'
import { formatDate } from '../lib/utils'

export default function Library() {
  const { user } = useAuth()
  const { t, locale } = useI18n()
  const toast = useToast()
  const [tab, setTab] = useState<'projects' | 'content'>('projects')
  const [projects, setProjects] = useState<Project[]>([])
  const [content, setContent] = useState<ContentItem[]>([])
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Project | null>(null)
  const [form, setForm] = useState({ name: '', description: '', tags: '' })
  const [viewing, setViewing] = useState<ContentItem | null>(null)

  const load = async () => {
    if (!user) return
    const [p, c] = await Promise.all([listProjects(user.id), listContent(user.id)])
    setProjects(p)
    setContent(c)
  }

  useEffect(() => {
    void load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user])

  const filteredProjects = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return projects
    return projects.filter((p) => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q) || p.tags.some((tag) => tag.toLowerCase().includes(q)))
  }, [projects, query])

  const filteredContent = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return content
    return content.filter((c) => c.title.toLowerCase().includes(q) || c.body.toLowerCase().includes(q))
  }, [content, query])

  const openNew = () => {
    setEditing(null)
    setForm({ name: '', description: '', tags: '' })
    setOpen(true)
  }

  const openEdit = (project: Project) => {
    setEditing(project)
    setForm({ name: project.name, description: project.description, tags: project.tags.join(', ') })
    setOpen(true)
  }

  const save = async () => {
    if (!user) return
    if (!form.name.trim()) {
      toast.push(t('c.error'), 'err')
      return
    }
    const tags = form.tags.split(',').map((s) => s.trim()).filter(Boolean)
    if (editing) {
      await updateProject(user.id, editing.id, { name: form.name, description: form.description, tags })
    } else {
      const created = await createProject(user.id, { name: form.name, description: form.description, tags })
      await logUsage(user.id, 'project', created.name)
    }
    await load()
    setOpen(false)
    toast.push(t('c.saved'))
  }

  const removeProject = async (project: Project) => {
    if (!user) return
    if (!window.confirm(t('l.confirm'))) return
    await deleteProject(user.id, project.id)
    await load()
    toast.push(t('c.saved'))
  }

  const removeContent = async (item: ContentItem) => {
    if (!user) return
    if (!window.confirm(t('l.confirm'))) return
    await deleteContent(user.id, item.id)
    await load()
    toast.push(t('c.saved'))
  }

  const countFor = (id: string) => content.filter((c) => c.projectId === id).length

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-black text-ink-100 sm:text-2xl">{t('l.title')}</h1>
          <p className="mt-1 text-xs text-ink-500">{t('l.sub')}</p>
        </div>
        <button type="button" className="btn-primary !py-2" onClick={openNew}>
          <Icon name="plus" className="h-4 w-4" />
          {t('l.newProject')}
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="flex rounded-xl border border-white/10 bg-white/[0.03] p-1">
          {(['projects', 'content'] as const).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setTab(k)}
              className={`rounded-lg px-3 py-1.5 text-[11px] font-bold transition ${tab === k ? 'bg-brand-grad text-white' : 'text-ink-400 hover:text-ink-100'}`}
            >
              {t(k === 'projects' ? 'l.projects' : 'l.content')} ({k === 'projects' ? projects.length : content.length})
            </button>
          ))}
        </div>
        <div className="relative min-w-0 flex-1">
          <Icon name="search" className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-500" />
          <input className="input !ps-9" placeholder={t('l.searchPh')} value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
      </div>

      {tab === 'projects' ? (
        filteredProjects.length === 0 ? (
          <Empty icon="folder" title={t('l.empty')} hint={t('l.newProject')} />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProjects.map((project) => (
              <div key={project.id} className="card card-hover flex flex-col p-4">
                <div className="flex items-start justify-between gap-2">
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-soft text-brand-300">
                    <Icon name="folder" className="h-4 w-4" />
                  </span>
                  <div className="flex gap-1">
                    <button type="button" className="rounded-lg p-1.5 text-ink-400 hover:bg-white/5 hover:text-ink-100" onClick={() => openEdit(project)} aria-label="edit">
                      <Icon name="edit" className="h-3.5 w-3.5" />
                    </button>
                    <button type="button" className="rounded-lg p-1.5 text-ink-400 hover:bg-rose-500/10 hover:text-rose-300" onClick={() => removeProject(project)} aria-label="delete">
                      <Icon name="trash" className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <p className="mt-3 truncate text-sm font-bold text-ink-100">{project.name}</p>
                <p className="mt-1 line-clamp-2 min-h-[2rem] text-[11px] leading-relaxed text-ink-500">{project.description || '—'}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {project.tags.slice(0, 3).map((tag) => <Badge key={tag} tone="muted">{tag}</Badge>)}
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-white/5 pt-2 text-[10px] text-ink-500">
                  <span>{countFor(project.id)} {t('l.items')}</span>
                  <span>{formatDate(project.updatedAt, locale)}</span>
                </div>
              </div>
            ))}
          </div>
        )
      ) : filteredContent.length === 0 ? (
        <Empty icon="file" title={t('l.empty')} hint={t('w.new')} />
      ) : (
        <div className="card divide-y divide-white/5">
          {filteredContent.map((item) => (
            <div key={item.id} className="flex items-center gap-3 p-3.5">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-electric-500/10 text-electric-300">
                <Icon name="file" className="h-4 w-4" />
              </span>
              <button type="button" className="min-w-0 flex-1 text-start" onClick={() => setViewing(item)}>
                <p className="truncate text-xs font-bold text-ink-100">{item.title}</p>
                <p className="truncate text-[10px] text-ink-500">{item.body.slice(0, 90) || '—'}</p>
              </button>
              <span className="hidden text-[10px] text-ink-500 sm:block">{formatDate(item.updatedAt, locale)}</span>
              <button type="button" className="rounded-lg p-1.5 text-ink-400 hover:bg-rose-500/10 hover:text-rose-300" onClick={() => removeContent(item)} aria-label="delete">
                <Icon name="trash" className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={open}
        title={editing ? t('c.edit') : t('l.newProject')}
        onClose={() => setOpen(false)}
        footer={
          <>
            <button type="button" className="btn-ghost !py-2" onClick={() => setOpen(false)}>{t('c.cancel')}</button>
            <button type="button" className="btn-primary !py-2" onClick={save}>{t('c.save')}</button>
          </>
        }
      >
        <div className="space-y-3">
          <label className="block">
            <span className="label">{t('l.pname')}</span>
            <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </label>
          <label className="block">
            <span className="label">{t('l.pdesc')}</span>
            <textarea className="input min-h-[80px]" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </label>
          <label className="block">
            <span className="label">{t('l.tags')}</span>
            <input className="input" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} placeholder="design, ramadan" />
          </label>
        </div>
      </Modal>

      <Modal open={!!viewing} title={viewing?.title ?? ''} onClose={() => setViewing(null)} wide>
        <pre className="whitespace-pre-wrap break-words font-sans text-xs leading-relaxed text-ink-300">{viewing?.body}</pre>
      </Modal>
    </div>
  )
}
