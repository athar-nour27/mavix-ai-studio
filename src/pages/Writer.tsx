import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useAuth } from '../lib/auth'
import { useI18n } from '../lib/i18n'
import { aiStatus } from '../lib/ai'
import { listProjects, logUsage, saveContent } from '../lib/repo'
import type { Project } from '../lib/types'
import { Icon } from '../components/Icons'
import { Badge, Empty, useToast } from '../components/UI'
import { readingMinutes, wordCount } from '../lib/utils'
import { downloadText } from '../lib/image'

const outlines: Record<'ar' | 'en', { label: string; text: string }[]> = {
  ar: [
    { label: 'منشور سوشيال', text: 'الخطاف: \n\nالفكرة الأساسية:\n\n٣ نقاط:\n١) \n٢) \n٣) \n\nالخلاصة:\n\nدعوة لاتخاذ إجراء:\n' },
    { label: 'مقال قصير', text: 'العنوان:\n\nالمقدمة:\n\nالمشكلة:\n\nالحل:\n\nمثال عملي:\n\nالخلاصة:\n' },
    { label: 'سكربت ريلز', text: 'المشهد ١ (٠-٣ث): \nالمشهد ٢ (٣-٨ث): \nالمشهد ٣ (٨-١٥ث): \nCTA:\n' },
  ],
  en: [
    { label: 'Social post', text: 'Hook:\n\nCore idea:\n\nThree points:\n1) \n2) \n3) \n\nTakeaway:\n\nCall to action:\n' },
    { label: 'Short article', text: 'Title:\n\nIntro:\n\nThe problem:\n\nThe solution:\n\nA real example:\n\nTakeaway:\n' },
    { label: 'Reels script', text: 'Scene 1 (0-3s): \nScene 2 (3-8s): \nScene 3 (8-15s): \nCTA:\n' },
  ],
}

export default function Writer() {
  const { user } = useAuth()
  const { t, locale } = useI18n()
  const toast = useToast()
  const [projects, setProjects] = useState<Project[]>([])
  const [projectId, setProjectId] = useState('')
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [savedAt, setSavedAt] = useState<string | null>(null)
  const [savedId, setSavedId] = useState<string | undefined>(undefined)
  const timer = useRef<number | null>(null)
  const ai = useMemo(() => aiStatus(), [])

  const draftKey = user ? `mavix.draft.${user.id}` : ''

  useEffect(() => {
    if (!user) return
    void listProjects(user.id, false).then(setProjects)
    const raw = localStorage.getItem(`mavix.draft.${user.id}`)
    if (raw) {
      try {
        const parsed = JSON.parse(raw) as { title: string; body: string; projectId?: string; savedId?: string }
        setTitle(parsed.title ?? '')
        setBody(parsed.body ?? '')
        setProjectId(parsed.projectId ?? '')
        setSavedId(parsed.savedId)
      } catch {
        /* ignore corrupt draft */
      }
    }
  }, [user])

  const persistDraft = useCallback(
    (next: { title: string; body: string; projectId: string }) => {
      if (!draftKey) return
      localStorage.setItem(draftKey, JSON.stringify({ ...next, savedId }))
      setSavedAt(new Date().toISOString())
    },
    [draftKey, savedId],
  )

  useEffect(() => {
    if (!draftKey) return
    if (timer.current) window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => persistDraft({ title, body, projectId }), 700)
    return () => {
      if (timer.current) window.clearTimeout(timer.current)
    }
  }, [title, body, projectId, draftKey, persistDraft])

  const words = wordCount(body)
  const paragraphs = body.split(/\n{2,}/).filter((p) => p.trim()).length

  const save = async () => {
    if (!user) return
    const item = await saveContent(user.id, { id: savedId, title: title || t('l.untitled'), body, projectId: projectId || undefined, kind: 'draft' })
    setSavedId(item.id)
    await logUsage(user.id, 'content', `${t('c.saved')}: ${item.title}`)
    toast.push(t('c.saved'))
  }

  const newDraft = () => {
    setTitle('')
    setBody('')
    setSavedId(undefined)
    if (draftKey) localStorage.removeItem(draftKey)
    setSavedAt(null)
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-black text-ink-100 sm:text-2xl">{t('w.title')}</h1>
          <p className="mt-1 text-xs text-ink-500">{t('w.sub')}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {savedAt ? <Badge tone="green"><Icon name="check" className="h-3 w-3" />{t('w.auto')}</Badge> : null}
          <button type="button" onClick={newDraft} className="btn-ghost !py-2">
            <Icon name="plus" className="h-4 w-4" />{t('w.new')}
          </button>
          <button type="button" onClick={save} className="btn-primary !py-2">
            <Icon name="download" className="h-4 w-4" />{t('w.saveLib')}
          </button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="card overflow-hidden lg:col-span-2">
          <div className="flex flex-wrap items-center gap-2 border-b border-white/10 p-3">
            <input
              className="min-w-0 flex-1 rounded-lg border border-transparent bg-transparent px-2 py-1.5 text-sm font-bold text-ink-100 outline-none placeholder:text-ink-500 focus:border-white/10"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t('w.titlePh')}
            />
            <select className="input !w-auto !py-1.5 text-xs" value={projectId} onChange={(e) => setProjectId(e.target.value)}>
              <option value="">{t('w.noProject')}</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>
          <textarea
            className="h-[46vh] w-full resize-none bg-transparent px-4 py-4 text-sm leading-relaxed text-ink-100 outline-none placeholder:text-ink-500 lg:h-[52vh]"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder={t('w.bodyPh')}
          />
          <div className="flex flex-wrap items-center gap-3 border-t border-white/10 px-4 py-2.5 text-[11px] font-bold text-ink-500">
            <span>{words} {t('c.words')}</span>
            <span>{body.length} {t('w.chars')}</span>
            <span>{paragraphs} {t('w.paras')}</span>
            <span>{readingMinutes(words)} {t('w.read')}</span>
            <div className="ms-auto flex gap-1.5">
              <button type="button" className="btn-ghost !px-2 !py-1 text-[11px]" onClick={() => downloadText(body, `${title || 'draft'}.txt`)}>{t('w.txt')}</button>
              <button type="button" className="btn-ghost !px-2 !py-1 text-[11px]" onClick={() => downloadText(`# ${title}\n\n${body}`, `${title || 'draft'}.md`, 'text/markdown')}>{t('w.md')}</button>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="card border-amber-500/25 p-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-black text-ink-100">{t('w.ai')}</h2>
              <Badge tone="amber">{t('w.aiOff')}</Badge>
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-ink-400">{t('w.aiWhy')}</p>
            <p className="mt-2 rounded-lg border border-white/10 bg-navy-950/50 p-2 text-[10px] leading-relaxed text-ink-500">{t('w.aiNeed')}</p>
            <button type="button" disabled className="btn-ghost mt-3 w-full !py-2 text-xs">
              <Icon name="wand" className="h-4 w-4" />{t('w.aiOff')}
            </button>
            <p className="mt-2 text-[10px] text-ink-500">{ai.reason}</p>
          </div>

          <div className="card p-4">
            <h2 className="text-sm font-black text-ink-100">{t('w.outline')}</h2>
            <p className="mt-1 text-[10px] text-ink-500">{t('w.outlineHint')}</p>
            <div className="mt-3 space-y-2">
              {outlines[locale].map((o) => (
                <button
                  key={o.label}
                  type="button"
                  onClick={() => setBody((prev) => (prev ? `${prev}\n\n${o.text}` : o.text))}
                  className="flex w-full items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-start text-[11px] font-bold text-ink-300 transition hover:border-brand-500/40 hover:text-ink-100"
                >
                  <Icon name="file" className="h-3.5 w-3.5 text-brand-300" />
                  {o.label}
                </button>
              ))}
            </div>
          </div>

          {projects.length === 0 ? <Empty icon="folder" title={t('lib.empty')} hint={t('l.newProject')} /> : null}
        </div>
      </div>
    </div>
  )
}
