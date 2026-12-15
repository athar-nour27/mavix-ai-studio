import { useI18n } from '../lib/i18n'
import { Icon } from '../components/Icons'

export default function Help() {
  const { t } = useI18n()
  const items = [1, 2, 3, 4, 5]
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-black text-ink-100 sm:text-2xl">{t('hp.title')}</h1>
        <p className="mt-1 text-xs text-ink-500">{t('hp.sub')}</p>
      </div>
      <div className="grid gap-3 lg:grid-cols-2">
        {items.map((n) => (
          <div key={n} className="card p-4">
            <p className="flex items-start gap-2 text-sm font-bold text-ink-100">
              <Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0 text-brand-300" />
              {t(`hp.q${n}`)}
            </p>
            <p className="mt-2 ps-6 text-[11px] leading-relaxed text-ink-400">{t(`hp.a${n}`)}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
