import { useMemo, useState } from 'react'
import { useAuth } from '../lib/auth'
import { useI18n } from '../lib/i18n'
import { logUsage } from '../lib/repo'
import { templates, drawTemplate } from '../data/templates'
import type { DesignTemplate } from '../data/templates'
import { Icon } from '../components/Icons'
import { useToast } from '../components/UI'
import { downloadBlob } from '../lib/image'

function Preview({ values }: { values: { headline: string; subhead: string; brand: string; from: string; to: string } }) {
  return (
    <div
      className="relative flex h-full w-full flex-col justify-center overflow-hidden p-[8%] text-start"
      style={{ backgroundImage: `linear-gradient(135deg, ${values.from}, ${values.to})`, containerType: 'inline-size' }}
    >
      <div className="pointer-events-none absolute -end-10 -top-10 h-1/2 w-1/2 rounded-full bg-electric-500/30 blur-3xl" />
      <span className="font-bold text-ink-100/85" style={{ fontSize: '3.4cqw' }}>{values.brand || 'MAVIX'}</span>
      <p className="mt-2 font-black leading-snug text-ink-100" style={{ fontSize: '7.4cqw' }}>{values.headline}</p>
      <p className="mt-2 font-semibold text-ink-100/80" style={{ fontSize: '3.6cqw' }}>{values.subhead}</p>
      <span className="mt-4 block h-[1.2cqw] w-1/5 rounded-full bg-electric-500" />
    </div>
  )
}

export default function Templates() {
  const { user } = useAuth()
  const { t, locale } = useI18n()
  const toast = useToast()
  const [selected, setSelected] = useState<DesignTemplate | null>(null)
  const [values, setValues] = useState({ headline: '', subhead: '', brand: 'MAVIX', from: '', to: '' })
  const [busy, setBusy] = useState(false)

  const open = (tpl: DesignTemplate) => {
    setSelected(tpl)
    setValues({
      headline: locale === 'ar' ? tpl.headlineAr : tpl.headlineEn,
      subhead: locale === 'ar' ? tpl.subAr : tpl.subEn,
      brand: 'MAVIX',
      from: tpl.from,
      to: tpl.to,
    })
  }

  const cardValues = useMemo(
    () => (tpl: DesignTemplate) => ({
      headline: locale === 'ar' ? tpl.headlineAr : tpl.headlineEn,
      subhead: locale === 'ar' ? tpl.subAr : tpl.subEn,
      brand: 'MAVIX',
      from: tpl.from,
      to: tpl.to,
    }),
    [locale],
  )

  const exportPng = async () => {
    if (!selected) return
    setBusy(true)
    try {
      const canvas = document.createElement('canvas')
      canvas.width = selected.width
      canvas.height = selected.height
      const ctx = canvas.getContext('2d')
      if (!ctx) throw new Error('canvas-unavailable')
      drawTemplate(ctx, selected, values)
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'))
      if (!blob) throw new Error('encode-failed')
      downloadBlob(blob, `${selected.id}-${Date.now()}.png`)
      if (user) await logUsage(user.id, 'template', `${selected.id} PNG`)
      toast.push(t('c.saved'))
    } catch {
      toast.push(t('c.error'), 'err')
    } finally {
      setBusy(false)
    }
  }

  if (selected) {
    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button type="button" className="btn-ghost !py-2" onClick={() => setSelected(null)}>
            <Icon name="arrowLeft" className="h-4 w-4 rtl:rotate-180" />
            {t('t.back')}
          </button>
          <button type="button" className="btn-primary !py-2" onClick={exportPng} disabled={busy}>
            <Icon name="download" className="h-4 w-4" />
            {busy ? t('t.exporting') : t('t.export')}
          </button>
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="card overflow-hidden p-3">
            <div className="mx-auto overflow-hidden rounded-xl" style={{ aspectRatio: `${selected.width} / ${selected.height}`, maxHeight: '58vh', width: '100%' }}>
              <Preview values={values} />
            </div>
            <p className="mt-2 text-center text-[10px] text-ink-500">{selected.width} × {selected.height} px</p>
          </div>
          <div className="card space-y-4 p-5">
            <label className="block">
              <span className="label">{t('t.head')}</span>
              <textarea className="input min-h-[70px]" value={values.headline} onChange={(e) => setValues({ ...values, headline: e.target.value })} />
            </label>
            <label className="block">
              <span className="label">{t('t.sub2')}</span>
              <input className="input" value={values.subhead} onChange={(e) => setValues({ ...values, subhead: e.target.value })} />
            </label>
            <label className="block">
              <span className="label">{t('t.brand')}</span>
              <input className="input" value={values.brand} onChange={(e) => setValues({ ...values, brand: e.target.value })} />
            </label>
            <div>
              <span className="label">{t('t.theme')}</span>
              <div className="flex gap-2">
                {[selected.from, selected.to].map((c, i) => (
                  <input
                    key={i}
                    type="color"
                    className="h-10 w-full cursor-pointer rounded-lg border border-white/10 bg-transparent"
                    value={i === 0 ? values.from : values.to}
                    onChange={(e) => setValues({ ...values, [i === 0 ? 'from' : 'to']: e.target.value })}
                  />
                ))}
              </div>
            </div>
            <p className="rounded-lg border border-white/10 bg-navy-950/50 p-2 text-[10px] leading-relaxed text-ink-500">{t('t.note')}</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-black text-ink-100 sm:text-2xl">{t('t.title')}</h1>
        <p className="mt-1 text-xs text-ink-500">{t('t.sub')}</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {templates.map((tpl) => (
          <button key={tpl.id} type="button" onClick={() => open(tpl)} className="card card-hover group overflow-hidden p-2 text-start">
            <div className="flex h-52 items-center justify-center rounded-xl bg-navy-950/50 p-2">
              <div
                className="overflow-hidden rounded-lg"
                style={{
                  aspectRatio: `${tpl.width} / ${tpl.height}`,
                  width: tpl.width >= tpl.height ? '100%' : 'auto',
                  height: tpl.width >= tpl.height ? 'auto' : '100%',
                }}
              >
                <Preview values={cardValues(tpl)} />
              </div>
            </div>
            <div className="flex items-center justify-between px-2 py-2.5">
              <div>
                <p className="text-xs font-bold text-ink-100">{locale === 'ar' ? tpl.nameAr : tpl.nameEn}</p>
                <p className="text-[10px] text-ink-500">{tpl.width} × {tpl.height}</p>
              </div>
              <span className="grid h-7 w-7 place-items-center rounded-full bg-white/[0.06] text-ink-400 transition group-hover:bg-brand-grad group-hover:text-white">
                <Icon name="arrowRight" className="h-3.5 w-3.5 rtl:rotate-180" />
              </span>
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}
