import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { useI18n } from '../lib/i18n'
import { Icon } from './Icons'
import { Logo } from './Logo'
import { Badge } from './UI'
import { cn } from '../lib/utils'

interface NavItem { to: string; icon: string; key: string; admin?: boolean }

const items: NavItem[] = [
  { to: '/app/dashboard', icon: 'dashboard', key: 'n.dashboard' },
  { to: '/app/writer', icon: 'pen', key: 'n.writer' },
  { to: '/app/templates', icon: 'layers', key: 'n.templates' },
  { to: '/app/images', icon: 'image', key: 'n.images' },
  { to: '/app/planner', icon: 'calendar', key: 'n.planner' },
  { to: '/app/library', icon: 'folder', key: 'n.library' },
  { to: '/app/admin', icon: 'shield', key: 'n.admin', admin: true },
  { to: '/app/settings', icon: 'settings', key: 'n.settings' },
]

export default function Layout() {
  const { user, logout } = useAuth()
  const { t, toggle, locale } = useI18n()
  const navigate = useNavigate()
  const [drawer, setDrawer] = useState(false)

  const visible = items.filter((i) => !i.admin || user?.role === 'admin')

  const nav = (
    <nav className="flex flex-col gap-1">
      {visible.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          onClick={() => setDrawer(false)}
          className={({ isActive }) => cn('nav-link', isActive && 'nav-link-active')}
        >
          <Icon name={item.icon} className="h-[18px] w-[18px]" />
          <span>{t(item.key)}</span>
        </NavLink>
      ))}
    </nav>
  )

  const sidebarInner = (
    <div className="flex h-full flex-col gap-6">
      <Link to="/app/dashboard" className="flex items-center justify-between">
        <Logo compact />
        <Badge tone="brand">{t('app.beta')}</Badge>
      </Link>
      <div className="divider" />
      {nav}
      <div className="mt-auto flex flex-col gap-3">
        <Link to="/" className="nav-link">
          <Icon name="globe" className="h-[18px] w-[18px]" />
          <span>{t('n.home')}</span>
        </Link>
        <div className="rounded-2xl border border-white/10 bg-brand-soft p-3">
          <p className="text-[11px] font-bold text-ink-300">{t('d.plan')}</p>
          <p className="mt-1 text-[11px] leading-relaxed text-ink-500">{t('d.planD')}</p>
        </div>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen lg:flex">
      {/* desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-e border-white/10 bg-navy-950/60 p-4 backdrop-blur-xl lg:block">
        {sidebarInner}
      </aside>

      {/* mobile drawer */}
      {drawer ? (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button type="button" aria-label="close" className="absolute inset-0 bg-navy-950/80 backdrop-blur-sm" onClick={() => setDrawer(false)} />
          <div className="absolute inset-y-0 start-0 w-72 animate-rise border-e border-white/10 bg-navy-900 p-4">{sidebarInner}</div>
        </div>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-white/10 bg-navy-900/80 px-4 py-3 backdrop-blur-xl lg:px-8">
          <button type="button" className="btn-ghost !px-2.5 !py-2 lg:hidden" onClick={() => setDrawer(true)} aria-label={t('n.menu')}>
            <Icon name="menu" className="h-5 w-5" />
          </button>
          <div className="lg:hidden">
            <Logo compact />
          </div>
          <div className="hidden flex-1 items-center gap-2 text-xs font-semibold text-ink-500 lg:flex">
            <Icon name="grid" className="h-4 w-4" />
            <span>{t('n.workspace')}</span>
          </div>
          <div className="ms-auto flex items-center gap-2">
            <button type="button" onClick={toggle} className="btn-ghost !px-3 !py-2" title={t('c.language')}>
              <Icon name="globe" className="h-4 w-4" />
              <span className="text-xs font-bold">{locale === 'ar' ? 'EN' : 'ع'}</span>
            </button>
            <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-2 py-1.5">
              <span className="grid h-7 w-7 place-items-center rounded-lg bg-brand-grad text-xs font-black text-white">
                {(user?.name || 'M').slice(0, 1).toUpperCase()}
              </span>
              <span className="hidden flex-col leading-tight sm:flex">
                <span className="max-w-[10rem] truncate text-[11px] font-bold text-ink-100">{user?.name}</span>
                <span className="text-[10px] text-ink-500">{user?.role === 'admin' ? t('c.admin') : t('c.user')}</span>
              </span>
            </div>
            <button
              type="button"
              onClick={async () => {
                await logout()
                navigate('/')
              }}
              className="btn-ghost !px-2.5 !py-2"
              title={t('c.logout')}
            >
              <Icon name="logout" className="h-4 w-4" />
            </button>
          </div>
        </header>
        <main className="flex-1 px-4 py-5 lg:px-8 lg:py-8">
          <div className="mx-auto w-full max-w-6xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
