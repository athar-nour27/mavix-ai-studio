import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { useI18n } from '../lib/i18n'
import { createProject, deleteContent, deleteProject, listContent, listProjects, logUsage, toggleFavorite, updateProject } from '../lib/repo'
import type { ContentItem, Project, ProjectCategory } from '../lib/types'
import { Icon } from '../components/Icons'
import { Badge, Empty, Modal, useToast } from '../components/UI'
import { formatDate } from '../lib/utils'
import { loadImageFromFile, renderToCanvas } from '../lib/image'

const cats: ProjectCategory[] = ['images', 'videos', 'designs', 'writing', 'audio', 'other']

async function makeThumb(file: File): Promise<string> {
  const img = await loadImageFromFile(file)
  const scale = Math.min(1, 480 / Math.max(img.naturalWidth, img.naturalHeight))
  const canvas = renderToCanvas(img, { width: Math.round(img.naturalWidth * scale), height: Math.round(img.naturalHeight * scale), type: 'image/jpeg' })
  return canvas.toDataURL('image/jpeg', 0.72)
}

export default function Projects() {
  const { user } = useAuth()
  const { t, locale } = useI18n()
  const toast = useToast()
  const fileRef = useRef<HTMLInputElement | null>(null)
  const [tab, setTab] = useState<'projects' | 'content'>('projects')
  const [projects, setProjects] = useState<Project[]>([])
  const [content, setContent] = useState<ContentItem[]>([])
  const [query, setQuery] = useState('')
  const [cat, setCat] = useState<'all' | ProjectCategory>('all')
  const [sort, setSort] = useState<'new' | 'old' | 'name'>('new')
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Project | null>(null)
  const [viewing, setViewing] = useState<Project | null>(null)
  const [preview, setPreview] = useState<ContentItem | null>(null)
  const [form, setForm] = useState<{ name: string; description: string; tags: string; category: ProjectCategory; thumbnailUrl?: string }>({
    name: '',
    description: '',
    tags: '',
    category: 'other',
  })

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

  const list = useMemo(() => {
    const q = query.trim().toLowerCase()
    let rows = projects.filter((p) => (cat === 'all' || p.category === cat) && (!q || p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q)))
    rows = [...rows].sort((a, b) => (sort === 'name' ? a.name.localeCompare(b.name) : sort === 'old' ? a.createdAt.localeCompare(b.createdAt) : b.createdAt.localeCompare(a.createdAt)))
    return rows
  }, [projects, query, cat, sort])

  const filteredContent = useMemo(() => {
    const q = query.trim().toLowerCase()
    return q ? content.filter((c) => c.title.toLowerCase().includes(q) || c.body.toLowerCase().includes(q)) : content
  }, [content, query])

  const openNew = () => {
    setEditing(null)
    setForm({ name: '', description: '', tags: '', category: 'other' })
    setOpen(true)
  }

  const openEdit = (p: Project) => {
    setEditing(p)
    setForm({ name: p.name, description: p.description, tags: p.tags.join(', '), category: p.category, thumbnailUrl: p.thumbnailUrl })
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
      await updateProject(user.id, editing.id, { name: form.name, description: form.description, tags, category: form.category, thumbnailUrl: form.thumbnailUrl })
      toast.push(t('c.saved'))
    } else {
      const created = await createProject(user.id, { name: form.name, description: form.description, tags, category: form.category, thumbnailUrl: form.thumbnailUrl })
      await logUsage(user.id, 'project', `${t('pj.new')}: ${created.name}`, { tool: 'projects', projectId: created.id })
      toast.push(t('c.saved'))
    }
    await load()
    setOpen(false)
  }

  const fav = async (p: Project) => {
    if (!user) return
    const next = await toggleFavorite(user.id, 'project', p.id)
    await updateProject(user.id, p.id, { favorite: next })
    await load()
  }

  const remove = async (p: Project) => {
    if (!user || !window.confirm(t('pj.delConfirm'))) return
    await deleteProject(user.id, p.id)
    await load()
    toast.push(t('c.deleted'))
  }

  const removeContent = async (item: ContentItem) => {
    if (!user || !window.confirm(t('l.confirm'))) return
    await deleteContent(user.id, item.id)
    await load()
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-black text-ink-100 sm:text-2xl">{t('pj.title')}</h1>
          <p className="mt-1 text-xs text-ink-500">{t('pj.sub')}</p>
        </div>
        <button type="button" className="btn-primary !py-2" onClick={openNew}>
          <Icon name="plus" className="h-4 w-4" />{t('pj.new')}
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="flex rounded-xl border border-white/10 bg-white/[0.03] p-1">
          {(['projects', 'content'] as const).map((k) => (
            <button key={k} type="button" onClick={() => setTab(k)} className={`rounded-lg px-3 py-1.5 text-[11px] font-bold transition ${tab === k ? 'bg-brand-grad text-white' : 'text-ink-400 hover:text-ink-100'}`}>
              {t(k === 'projects' ? 'pj.title' : 'pj.content')} ({k === 'projects' ? projects.length : content.length})
            </button>
          ))}
        </div>
        <div className="relative min-w-[8rem] flex-1">
          <Icon name="search" className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-500" />
          <input className="input !ps-9" placeholder={t('l.searchPh')} value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        {tab === 'projects' ? (
          <>
            <select className="input !w-auto text-xs" value={cat} onChange={(e) => setCat(e.target.value as typeof cat)}>
              <option value="all">{t('pj.filter')}: {t('c.all')}</option>
              {cats.map((c) => <option key={c} value={c}>{t(`cat.${c}`)}</option>)}
            </select>
            <select className="input !w-auto text-xs" value={sort} onChange={(e) => setSort(e.target.value as typeof sort)}>
              <option value="new">{t('pj.sortNew')}</option>
              <option value="old">{t('pj.sortOld')}</option>
              <option value="name">{t('pj.sortName')}</option>
            </select>
          </>
        ) : null}
      </div>

      {tab === 'projects' ? (
        list.length === 0 ? (
          <Empty icon="folder" title={t('pj.empty')} hint={t('d2.noProjects')} />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((p) => (
              <div key={p.id} className="card card-hover flex flex-col overflow-hidden">
                <div className="relative h-32 bg-navy-950/60">
                  {p.thumbnailUrl ? (
                    <img src={p.thumbnailUrl} alt={p.name} className="h-full w-full object-cover" />
                  ) : (
                    <div className="grid h-full w-full place-items-center bg-brand-soft text-brand-300"><Icon name="image" className="h-7 w-7" /></div>
                  )}
                  <button type="button" onClick={() => fav(p)} className="absolute end-2 top-2 grid h-7 w-7 place-items-center rounded-full bg-navy-950/70 text-ink-300 hover:text-amber-300" aria-label={t('pj.fav')}>
                    <Icon name="star" className={`h-3.5 w-3.5 ${p.favorite ? 'text-amber-300' : ''}`} />
                  </button>
                </div>
                <div className="flex flex-1 flex-col p-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <p className="min-w-0 flex-1 truncate text-sm font-bold text-ink-100">{p.name}</p>
                    <Badge tone="muted">{t(`cat.${p.category}`)}</Badge>
                  </div>
                  <p className="mt-1 line-clamp-2 min-h-[2rem] text-[11px] leading-relaxed text-ink-500">{p.description || '—'}</p>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {p.tags.slice(0, 3).map((tag) => <span key={tag} className="chip !px-2 !py-0.5 !text-[10px]">{tag}</span>)}
                  </div>
                  <div className="mt-3 flex items-center gap-1 border-t border-white/5 pt-2">
                    <button type="button" className="btn-ghost !px-2 !py-1 text-[10px]" onClick={() => setViewing(p)}>{t('pj.open')}</button>
                    <button type="button" className="btn-ghost !px-2 !py-1 text-[10px]" onClick={() => openEdit(p)}>{t('c.edit')}</button>
                    <button type="button" className="btn-danger !px-2 !py-1 text-[10px]" onClick={() => remove(p)}>{t('c.delete')}</button>
                    <span className="ms-auto text-[9px] text-ink-600">{formatDate(p.updatedAt, locale)}</span>
                  </div>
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
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-electric-500/10 text-electric-300"><Icon name="file" className="h-4 w-4" /></span>
              <button type="button" className="min-w-0 flex-1 text-start" onClick={() => setPreview(item)}>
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
        title={editing ? t('c.edit') : t('pj.new')}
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
            <span className="label">{t('pj.name')}</span>
            <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </label>
          <label className="block">
            <span className="label">{t('pj.desc')}</span>
            <textarea className="input min-h-[70px]" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="label">{t('pj.cat')}</span>
              <select className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as ProjectCategory })}>
                {cats.map((c) => <option key={c} value={c}>{t(`cat.${c}`)}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="label">{t('pj.tags')}</span>
              <input className="input" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} placeholder="design, ramadan" />
            </label>
          </div>
          <div>
            <span className="label">{t('pj.thumb')}</span>
            <div className="flex items-center gap-2">
              {form.thumbnailUrl ? <img src={form.thumbnailUrl} alt="thumb" className="h-14 w-20 rounded-lg object-cover" /> : null}
              <button type="button" className="btn-ghost !py-2 text-xs" onClick={() => fileRef.current?.click()}>
                <Icon name="upload" className="h-4 w-4" />{t('pj.upload')}
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={async (e) => {
                  const file = e.target.files?.[0]
                  if (file) {
                    try {
                      const thumb = await makeThumb(file)
                      setForm((f) => ({ ...f, thumbnailUrl: thumb }))
                    } catch {
                      toast.push(t('c.error'), 'err')
                    }
                  }
                  e.target.value = ''
                }}
              />
            </div>
          </div>
        </div>
      </Modal>

      <Modal open={!!viewing} title={viewing?.name ?? ''} onClose={() => setViewing(null)} wide>
        {viewing ? (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              <Badge tone="muted">{t(`cat.${viewing.category}`)}</Badge>
              <Badge tone="muted">{formatDate(viewing.createdAt, locale)}</Badge>
              {viewing.favorite ? <Badge tone="amber">{t('pj.fav')}</Badge> : null}
            </div>
            <p className="text-xs leading-relaxed text-ink-300">{viewing.description || '—'}</p>
            <div className="flex flex-wrap gap-2">
              <Link to="/app/writer" className="btn-primary !py-2 text-xs"><Icon name="pen" className="h-4 w-4" />{t('n.writer')}</Link>
              <button type="button" className="btn-ghost !py-2 text-xs" onClick={() => { setViewing(null); openEdit(viewing) }}>{t('c.edit')}</button>
            </div>
            <div className="divider" />
            <p className="text-[11px] font-black text-ink-200">{t('pj.content')} ({content.filter((c) => c.projectId === viewing.id).length})</p>
            <div className="space-y-2">
              {content.filter((c) => c.projectId === viewing.id).map((c) => (
                <button key={c.id} type="button" onClick={() => setPreview(c)} className="flex w-full items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] p-2 text-start hover:border-brand-500/40">
                  <Icon name="file" className="h-3.5 w-3.5 text-brand-300" />
                  <span className="truncate text-[11px] font-bold text-ink-100">{c.title}</span>
                </button>
              ))}
              {content.filter((c) => c.projectId === viewing.id).length === 0 ? <p className="text-[11px] text-ink-500">{t('l.empty')}</p> : null}
            </div>
          </div>
        ) : null}
      </Modal>

      <Modal open={!!preview} title={preview?.title ?? ''} onClose={() => setPreview(null)} wide>
        <pre className="whitespace-pre-wrap break-words font-sans text-xs leading-relaxed text-ink-300">{preview?.body}</pre>
      </Modal>
    </div>
  )
}
