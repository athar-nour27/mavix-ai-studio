import { useEffect, useMemo, useState } from 'react'
import { useAuth } from '../lib/auth'
import { useI18n } from '../lib/i18n'
import { deletePlan, listPlan, logUsage, upsertPlan } from '../lib/repo'
import type { PlanItem, PlanStatus } from '../lib/types'
import { Icon } from '../components/Icons'
import { Modal, useToast } from '../components/UI'
import { isoDay, monthGrid, monthLabel, todayISO, weekdayLabels } from '../lib/utils'

const statusTone: Record<PlanStatus, string> = {
  idea: 'border-ink-500/40 bg-ink-500/10 text-ink-300',
  draft: 'border-amber-500/40 bg-amber-500/10 text-amber-300',
  scheduled: 'border-electric-500/40 bg-electric-500/10 text-electric-300',
  published: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300',
}

export default function Planner() {
  const { user } = useAuth()
  const { t, locale } = useI18n()
  const toast = useToast()
  const [items, setItems] = useState<PlanItem[]>([])
  const [cursor, setCursor] = useState(() => new Date())
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<PlanItem | null>(null)
  const [form, setForm] = useState({ title: '', platform: 'Instagram', date: todayISO(), status: 'idea' as PlanStatus, notes: '' })

  const load = async () => {
    if (!user) return
    setItems(await listPlan(user.id))
  }

  useEffect(() => {
    void load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user])

  const grid = useMemo(() => monthGrid(cursor.getFullYear(), cursor.getMonth(), locale === 'ar'), [cursor, locale])
  const days = useMemo(() => weekdayLabels(locale, locale === 'ar'), [locale])
  const today = todayISO()

  const openNew = (date: string) => {
    setEditing(null)
    setForm({ title: '', platform: 'Instagram', date, status: 'idea', notes: '' })
    setOpen(true)
  }

  const openEdit = (item: PlanItem) => {
    setEditing(item)
    setForm({ title: item.title, platform: item.platform, date: item.date, status: item.status, notes: item.notes ?? '' })
    setOpen(true)
  }

  const save = async () => {
    if (!user) return
    if (!form.title.trim()) {
      toast.push(t('c.error'), 'err')
      return
    }
    await upsertPlan(user.id, { id: editing?.id, ...form })
    await logUsage(user.id, 'plan', `${form.title} · ${form.date}`)
    await load()
    setOpen(false)
    toast.push(t('c.saved'))
  }

  const remove = async () => {
    if (!user || !editing) return
    await deletePlan(user.id, editing.id)
    await load()
    setOpen(false)
    toast.push(t('c.saved'))
  }

  const shift = (delta: number) => setCursor((prev) => new Date(prev.getFullYear(), prev.getMonth() + delta, 1))
  const upcoming = items.filter((i) => i.date >= today).slice(0, 5)

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-black text-ink-100 sm:text-2xl">{t('pl.title')}</h1>
          <p className="mt-1 text-xs text-ink-500">{t('pl.sub')}</p>
        </div>
        <button type="button" className="btn-primary !py-2" onClick={() => openNew(today)}>
          <Icon name="plus" className="h-4 w-4" />
          {t('pl.add')}
        </button>
      </div>

      <div className="grid gap-4 lg:grid-cols-4">
        <div className="card p-3 lg:col-span-3">
          <div className="mb-3 flex items-center justify-between">
            <button type="button" className="btn-ghost !px-2 !py-1.5" onClick={() => shift(-1)} aria-label="prev">
              <Icon name="arrowRight" className="h-4 w-4 rotate-180 rtl:rotate-0" />
            </button>
            <p className="text-sm font-black text-ink-100">{monthLabel(cursor.getFullYear(), cursor.getMonth(), locale)}</p>
            <button type="button" className="btn-ghost !px-2 !py-1.5" onClick={() => shift(1)} aria-label="next">
              <Icon name="arrowRight" className="h-4 w-4 rtl:rotate-180" />
            </button>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold text-ink-500">
            {days.map((d) => <span key={d} className="py-1">{d}</span>)}
          </div>
          <div className="mt-1 grid grid-cols-7 gap-1">
            {grid.map((day) => {
              const key = isoDay(day)
              const inMonth = day.getMonth() === cursor.getMonth()
              const dayItems = items.filter((i) => i.date === key)
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => (dayItems.length ? openEdit(dayItems[0]) : openNew(key))}
                  className={`flex min-h-[74px] flex-col items-start rounded-lg border p-1.5 text-start transition ${
                    inMonth ? 'border-white/10 bg-white/[0.03] hover:border-brand-500/40' : 'border-white/5 bg-transparent opacity-45'
                  } ${key === today ? 'ring-1 ring-brand-500/60' : ''}`}
                >
                  <span className={`text-[10px] font-black ${key === today ? 'text-brand-300' : 'text-ink-400'}`}>{day.getDate()}</span>
                  <span className="mt-1 flex flex-col gap-0.5">
                    {dayItems.slice(0, 2).map((item) => (
                      <span key={item.id} className={`truncate rounded border px-1 py-0.5 text-[9px] font-bold ${statusTone[item.status]}`}>{item.title}</span>
                    ))}
                    {dayItems.length > 2 ? <span className="text-[9px] font-bold text-ink-500">+{dayItems.length - 2}</span> : null}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        <div className="card p-4">
          <h2 className="text-sm font-black text-ink-100">{t('pl.upcoming')}</h2>
          <div className="mt-3 space-y-2">
            {upcoming.length === 0 ? (
              <p className="rounded-lg border border-dashed border-white/10 p-3 text-[11px] text-ink-500">{t('pl.empty')}</p>
            ) : (
              upcoming.map((item) => (
                <button key={item.id} type="button" onClick={() => openEdit(item)} className="flex w-full flex-col gap-1 rounded-xl border border-white/10 bg-white/[0.03] p-2.5 text-start hover:border-brand-500/40">
                  <span className="truncate text-[11px] font-bold text-ink-100">{item.title}</span>
                  <span className="flex items-center gap-2 text-[10px] text-ink-500">
                    <span>{item.date}</span>
                    <span className={`rounded border px-1 py-0.5 font-bold ${statusTone[item.status]}`}>{t(`pl.${item.status}`)}</span>
                  </span>
                </button>
              ))
            )}
          </div>
        </div>
      </div>

      <Modal
        open={open}
        title={editing ? t('c.edit') : t('pl.add')}
        onClose={() => setOpen(false)}
        footer={
          <>
            {editing ? (
              <button type="button" className="btn-danger !py-2" onClick={remove}>{t('c.delete')}</button>
            ) : null}
            <button type="button" className="btn-ghost !py-2" onClick={() => setOpen(false)}>{t('c.cancel')}</button>
            <button type="button" className="btn-primary !py-2" onClick={save}>{t('c.save')}</button>
          </>
        }
      >
        <div className="space-y-3">
          <label className="block">
            <span className="label">{t('pl.post')}</span>
            <input className="input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="label">{t('pl.platform')}</span>
              <select className="input" value={form.platform} onChange={(e) => setForm({ ...form, platform: e.target.value })}>
                {['Instagram', 'TikTok', 'YouTube', 'LinkedIn', 'X', 'Facebook'].map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="label">{t('pl.date')}</span>
              <input className="input" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
            </label>
          </div>
          <label className="block">
            <span className="label">{t('pl.status')}</span>
            <select className="input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as PlanStatus })}>
              {(['idea', 'draft', 'scheduled', 'published'] as PlanStatus[]).map((s) => <option key={s} value={s}>{t(`pl.${s}`)}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="label">{t('pl.notes')} ({t('c.optional')})</span>
            <textarea className="input min-h-[80px]" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          </label>
        </div>
      </Modal>
    </div>
  )
}
