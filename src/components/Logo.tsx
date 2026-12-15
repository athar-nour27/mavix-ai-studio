import { useI18n } from '../lib/i18n'

export function LogoMark({ className = 'h-9 w-9' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="mavix-mark" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stopColor="#8057FF" />
          <stop offset="100%" stopColor="#398BFF" />
        </linearGradient>
      </defs>
      <path
        d="M11 44 V23 L24.5 37.5 L32 26 L39.5 37.5 L53 23 V44"
        fill="none"
        stroke="url(#mavix-mark)"
        strokeWidth="6.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="11" cy="50.5" r="3.6" fill="url(#mavix-mark)" />
      <circle cx="53" cy="50.5" r="3.6" fill="url(#mavix-mark)" />
    </svg>
  )
}

export function Logo({ compact = false }: { compact?: boolean }) {
  const { t } = useI18n()
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark className={compact ? 'h-8 w-8' : 'h-10 w-10'} />
      <span className="flex flex-col leading-none">
        <span className="font-display text-lg font-bold tracking-wide text-ink-100">{t('app.name')}</span>
        <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-ink-400">{t('app.studio')}</span>
      </span>
    </span>
  )
}
