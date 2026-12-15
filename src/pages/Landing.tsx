import { Link } from 'react-router-dom'
import { useI18n } from '../lib/i18n'
import { useAuth } from '../lib/auth'
import { Icon } from '../components/Icons'
import { Logo } from '../components/Logo'

const featureIcons = ['zap', 'shield', 'cloud', 'headset', 'crown']
const featureKeys = ['f.speed', 'f.secure', 'f.save', 'f.help', 'f.plans']
const featureSubs = ['f.speedS', 'f.secureS', 'f.saveS', 'f.helpS', 'f.plansS']

const studios = [
  { icon: 'pen', t: 's.writing', s: 's.writingS', to: '/app/writer', grad: 'from-brand-500/30 to-brand-500/5', tint: 'text-brand-300' },
  { icon: 'layers', t: 's.templates', s: 's.templatesS', to: '/app/templates', grad: 'from-electric-500/30 to-electric-500/5', tint: 'text-electric-300' },
  { icon: 'image', t: 's.images', s: 's.imagesS', to: '/app/images', grad: 'from-brand-500/30 to-electric-500/10', tint: 'text-brand-300' },
  { icon: 'calendar', t: 's.planner', s: 's.plannerS', to: '/app/planner', grad: 'from-electric-500/30 to-brand-500/10', tint: 'text-electric-300' },
  { icon: 'folder', t: 's.library', s: 's.libraryS', to: '/app/library', grad: 'from-brand-500/25 to-white/5', tint: 'text-brand-300' },
  { icon: 'shield', t: 's.admin', s: 's.adminS', to: '/app/dashboard', grad: 'from-electric-500/25 to-white/5', tint: 'text-electric-300' },
]

const plans = [
  { key: 'free', price: 0, note: 'p.freeN', name: 'p.free' },
  { key: 'starter', price: 99, note: 'p.starterN', name: 'p.starter' },
  { key: 'creator', price: 199, note: 'p.creatorN', name: 'p.creator' },
  { key: 'pro', price: 399, note: 'p.proN', name: 'p.pro' },
]

export default function Landing() {
  const { t, toggle, locale } = useI18n()
  const { user } = useAuth()
  const appLink = user ? '/app/dashboard' : '/register'

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-white/5 bg-navy-950/70 backdrop-blur-xl">
        <div className="container-page flex h-16 items-center gap-4">
          <Link to="/" className="shrink-0">
            <Logo compact />
          </Link>
          <nav className="hidden items-center gap-1 text-sm font-semibold text-ink-300 lg:flex">
            <a href="#top" className="rounded-lg px-3 py-2 hover:bg-white/5 hover:text-ink-100">{t('n.home')}</a>
            <a href="#tools" className="rounded-lg px-3 py-2 hover:bg-white/5 hover:text-ink-100">{t('n.tools')}</a>
            <a href="#studios" className="rounded-lg px-3 py-2 hover:bg-white/5 hover:text-ink-100">{t('n.templates')}</a>
            <a href="#pricing" className="rounded-lg px-3 py-2 hover:bg-white/5 hover:text-ink-100">{t('n.pricing')}</a>
            <a href="#how" className="rounded-lg px-3 py-2 hover:bg-white/5 hover:text-ink-100">{t('n.help')}</a>
          </nav>
          <div className="ms-auto flex items-center gap-2">
            <button type="button" onClick={toggle} className="btn-ghost !px-3 !py-2">
              <Icon name="globe" className="h-4 w-4" />
              <span className="text-xs font-bold">{locale === 'ar' ? 'EN' : 'ع'}</span>
            </button>
            {user ? (
              <Link to="/app/dashboard" className="btn-primary !py-2">{t('n.openApp')}</Link>
            ) : (
              <>
                <Link to="/login" className="btn-ghost hidden !py-2 sm:inline-flex">{t('c.login')}</Link>
                <Link to="/register" className="btn-primary !py-2">
                  <Icon name="sparkles" className="h-4 w-4" />
                  {t('c.register')}
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* hero */}
      <section id="top" className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 grid-lines opacity-40" />
        <div className="pointer-events-none absolute -top-32 end-0 h-[32rem] w-[32rem] rounded-full bg-brand-500/20 blur-[120px]" />
        <div className="pointer-events-none absolute bottom-0 start-0 h-[26rem] w-[26rem] rounded-full bg-electric-500/15 blur-[120px]" />
        <div className="container-page relative grid items-center gap-12 py-14 lg:grid-cols-2 lg:py-24">
          <div>
            <span className="chip border-brand-500/30 bg-brand-500/10 text-brand-300">
              <Icon name="sparkles" className="h-3.5 w-3.5" />
              {t('h.badge')}
            </span>
            <h1 className="mt-5 text-4xl font-black leading-[1.15] tracking-tight text-ink-100 sm:text-5xl lg:text-6xl">
              {t('h.t1')}
              <br />
              <span className="grad-text">{t('h.t2')}</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-400">{t('h.desc')}</p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link to={appLink} className="btn-primary !px-6 !py-3 text-sm">
                <Icon name="zap" className="h-4 w-4" />
                {t('h.cta1')}
              </Link>
              <a href="#studios" className="btn-ghost !px-6 !py-3 text-sm">
                <Icon name="grid" className="h-4 w-4" />
                {t('h.cta2')}
              </a>
            </div>
            <p className="mt-4 flex items-center gap-2 text-xs font-semibold text-ink-500">
              <Icon name="check" className="h-4 w-4 text-emerald-400" />
              {t('h.note')}
            </p>
          </div>

          {/* preview */}
          <div className="relative">
            <div className="absolute -inset-6 rounded-[2rem] bg-brand-grad opacity-20 blur-3xl" />
            <div className="card relative animate-float overflow-hidden p-4">
              <div className="flex items-center justify-between pb-3">
                <div className="flex items-center gap-2">
                  <Logo compact />
                </div>
                <div className="flex gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-white/20" />
                  <span className="h-2 w-2 rounded-full bg-white/20" />
                  <span className="h-2 w-2 rounded-full bg-brand-400" />
                </div>
              </div>
              <div className="flex gap-3">
                <div className="hidden w-14 shrink-0 flex-col items-center gap-3 rounded-xl border border-white/10 bg-navy-950/60 py-3 sm:flex">
                  {['dashboard', 'pen', 'layers', 'image', 'calendar'].map((n, i) => (
                    <span key={n} className={i === 0 ? 'grid h-8 w-8 place-items-center rounded-lg bg-brand-grad text-white' : 'grid h-8 w-8 place-items-center rounded-lg bg-white/5 text-ink-400'}>
                      <Icon name={n} className="h-4 w-4" />
                    </span>
                  ))}
                </div>
                <div className="min-w-0 flex-1 space-y-3">
                  <div className="rounded-xl border border-white/10 bg-brand-soft p-3">
                    <p className="text-[10px] font-bold text-ink-400">{t('h.prev')}</p>
                    <p className="mt-1 text-sm font-bold text-ink-100">{t('h.prevSub')}</p>
                    <div className="mt-3 flex gap-1.5">
                      {[0, 1, 2, 3].map((i) => (
                        <span key={i} className="h-1.5 flex-1 rounded-full bg-white/10">
                          <span className="block h-full rounded-full bg-brand-grad" style={{ width: `${[80, 55, 92, 35][i]}%` }} />
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {['pen', 'image', 'layers', 'calendar'].map((n) => (
                      <div key={n} className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] p-2.5">
                        <span className="grid h-7 w-7 place-items-center rounded-lg bg-brand-500/15 text-brand-300">
                          <Icon name={n} className="h-3.5 w-3.5" />
                        </span>
                        <span className="h-1.5 flex-1 rounded-full bg-white/10" />
                      </div>
                    ))}
                  </div>
                  <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-navy-950/60 p-2.5">
                    <span className="grid h-6 w-6 place-items-center rounded-md bg-electric-500/20 text-electric-300">
                      <Icon name="chart" className="h-3.5 w-3.5" />
                    </span>
                    <span className="h-1.5 w-24 rounded-full bg-white/10" />
                    <span className="ms-auto h-1.5 w-10 rounded-full bg-brand-400/60" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* features strip */}
      <section id="tools" className="container-page pb-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {featureKeys.map((key, i) => (
            <div key={key} className="card card-hover flex items-center gap-3 p-4">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand-300">
                <Icon name={featureIcons[i]} className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-ink-100">{t(key)}</p>
                <p className="truncate text-[11px] text-ink-500">{t(featureSubs[i])}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* studios */}
      <section id="studios" className="container-page py-16">
        <div className="mb-8 text-center">
          <h2 className="text-2xl font-black text-ink-100 sm:text-3xl">{t('s.title')}</h2>
          <p className="mt-2 text-sm text-ink-400">{t('s.sub')}</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {studios.map((s) => (
            <Link key={s.t} to={s.to} className="card card-hover group relative overflow-hidden p-5">
              <div className={`pointer-events-none absolute -end-8 -top-8 h-28 w-28 rounded-full bg-gradient-to-br ${s.grad} blur-2xl`} />
              <div className="flex items-start justify-between">
                <span className={`grid h-11 w-11 place-items-center rounded-xl bg-white/[0.06] ${s.tint}`}>
                  <Icon name={s.icon} className="h-5 w-5" />
                </span>
                <span className="grid h-7 w-7 place-items-center rounded-full bg-white/[0.06] text-ink-400 transition group-hover:bg-brand-grad group-hover:text-white">
                  <Icon name="arrowRight" className="h-3.5 w-3.5 rtl:rotate-180" />
                </span>
              </div>
              <p className="mt-4 text-sm font-bold text-ink-100">{t(s.t)}</p>
              <p className="mt-1 text-xs leading-relaxed text-ink-500">{t(s.s)}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* how */}
      <section id="how" className="container-page py-12">
        <div className="card p-6 sm:p-10">
          <div className="mb-8 text-center">
            <h2 className="text-2xl font-black text-ink-100 sm:text-3xl">{t('how.title')}</h2>
            <p className="mt-2 text-sm text-ink-400">{t('how.sub')}</p>
          </div>
          <div className="grid gap-6 sm:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="relative flex flex-col items-center gap-3 text-center">
                <span className="grid h-12 w-12 place-items-center rounded-2xl border border-brand-500/30 bg-brand-500/10 text-sm font-black text-brand-300">{n}</span>
                <p className="text-sm font-bold text-ink-100">{t(`how.${n}`)}</p>
                <p className="text-xs leading-relaxed text-ink-500">{t(`how.${n}s`)}</p>
                {n < 3 ? <span className="absolute end-0 top-6 hidden h-px w-1/4 bg-gradient-to-r from-brand-500/40 to-transparent sm:block" /> : null}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* pricing */}
      <section id="pricing" className="container-page py-12">
        <div className="mb-8 text-center">
          <h2 className="text-2xl font-black text-ink-100 sm:text-3xl">{t('p.title')}</h2>
          <p className="mt-2 text-sm text-ink-400">{t('p.sub')}</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {plans.map((plan, idx) => {
            const isFree = idx === 0
            return (
              <div key={plan.key} className={`card relative flex flex-col p-5 ${isFree ? 'border-brand-500/40 shadow-glow-sm' : 'opacity-90'}`}>
                {isFree ? <span className="absolute -top-3 start-4 rounded-full bg-brand-grad px-2.5 py-0.5 text-[10px] font-black text-white">{t('p.active')}</span> : null}
                <p className="text-sm font-black text-ink-100">{t(plan.name)}</p>
                <p className="mt-1 text-[11px] text-ink-500">{t(plan.note)}</p>
                <div className="mt-4 flex items-baseline gap-1">
                  <span className="font-display text-3xl font-bold text-ink-100">{plan.price}</span>
                  <span className="text-xs font-semibold text-ink-500">{t('p.cur')} / {t('p.month')}</span>
                </div>
                <ul className="mt-4 space-y-2 text-[11px] text-ink-400">
                  {['s.writing', 's.images', 's.templates', 's.planner'].map((f) => (
                    <li key={f} className="flex items-center gap-2">
                      <Icon name="check" className="h-3.5 w-3.5 text-emerald-400" />
                      {t(f)}
                    </li>
                  ))}
                </ul>
                <div className="mt-5">
                  {isFree ? (
                    <Link to={appLink} className="btn-primary w-full">{t('p.start')}</Link>
                  ) : (
                    <button type="button" disabled className="btn-ghost w-full" title={t('p.note')}>
                      {t('c.notEnabled')}
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
        <p className="mt-4 text-center text-[11px] text-ink-500">{t('p.note')}</p>
      </section>

      {/* quote */}
      <section className="container-page py-8">
        <div className="card flex flex-col items-center gap-4 p-8 text-center sm:p-12">
          <Icon name="sparkles" className="h-7 w-7 text-brand-400" />
          <p className="max-w-2xl text-lg font-bold leading-relaxed text-ink-100 sm:text-xl">{t('q.text')}</p>
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-brand-grad text-sm font-black text-white">M</span>
            <div className="text-start">
              <p className="text-xs font-bold text-ink-100">{t('q.author')}</p>
              <p className="text-[11px] text-ink-500">{t('q.role')}</p>
            </div>
          </div>
        </div>
      </section>

      <footer className="mt-10 border-t border-white/10 bg-navy-950/60">
        <div className="container-page grid gap-8 py-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Logo />
            <p className="mt-3 text-xs font-bold text-ink-400">{t('app.tagline')}</p>
            <p className="mt-1 text-[11px] text-ink-500">{t('ft.built')}</p>
          </div>
          <div>
            <p className="text-xs font-black text-ink-100">{t('ft.product')}</p>
            <ul className="mt-3 space-y-2 text-[11px] text-ink-400">
              <li><a className="hover:text-ink-100" href="#studios">{t('s.title')}</a></li>
              <li><a className="hover:text-ink-100" href="#tools">{t('n.tools')}</a></li>
              <li><a className="hover:text-ink-100" href="#pricing">{t('n.pricing')}</a></li>
            </ul>
          </div>
          <div>
            <p className="text-xs font-black text-ink-100">{t('ft.legal')}</p>
            <ul className="mt-3 space-y-2 text-[11px] text-ink-400">
              <li>{t('ft.privacy')}</li>
              <li>{t('ft.terms')}</li>
            </ul>
          </div>
          <div className="flex flex-col gap-2">
            <Link to="/login" className="btn-ghost !py-2">{t('c.login')}</Link>
            <Link to="/register" className="btn-primary !py-2">{t('c.register')}</Link>
          </div>
        </div>
        <div className="border-t border-white/5 py-4 text-center text-[11px] text-ink-500">
          © {new Date().getFullYear()} MAVIX AI Studio — {t('ft.rights')}
        </div>
      </footer>
    </div>
  )
}
