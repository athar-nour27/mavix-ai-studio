import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { useI18n } from '../lib/i18n'
import { listNotifications, markAllNotificationsRead, markNotificationRead } from '../lib/repo'
import type { AppNotification } from '../lib/types'
import { Icon } from './Icons'
import { Logo } from './Logo'
import { Badge } from './UI'
import { cn, formatDateTime } from '../lib/utils'

interface NavItem { to: string; icon: string; key: string; admin?: boolean }

const items: NavItem[] = [
  { to: '/app/dashboard', icon: 'dashboard', key: 'n.overview' },
  { to: '/app/writer', icon: 'pen', key: 'n.writer' },
  { to: '/app/templates', icon: 'layers', key: 'n.design' },
  { to: '/app/images', icon: 'image', key: 'n.images' },
  { to: '/app/planner', icon: 'calendar', key: 'n.planner' },
  { to: '/app/projects', icon: 'folder', key: 'n.projects' },
  { to: '/app/favorites', icon: 'star', key: 'n.favorites' },
  { to: '/app/usage', icon: 'chart', key: 'n.usage' },
  { to: '/app/admin', icon: 'shield', key: 'n.admin', admin: true },
  { to: '/app/settings', icon: 'settings', key: 'n.settings' },
  { to: '/app/help', icon: 'headset', key: 'n.help' },
]

function Avatar({ name, url, size = 9 }: { name: string; url?: string; size?: number }) {
  if (url) return <img src={url} alt={name} className="rounded-lg object-cover" style={{ width: size * 4, height: size * 4 }} />
  return (
    <span className="grid place-items-center rounded-lg bg-brand-grad text-xs font-black text-white" style={{ width: size * 4, height: size * 4 }}>
      {name.slice(0, 1).toUpperCase()}
    </span>
  )
}

export default function Layout() {
  const { user, logout } = useAuth()
  const { t, toggle, locale } = useI18n()
  const navigate = useNavigate()
  const [drawer, setDrawer] = useState(false)
  const [bell, setBell] = useState(false)
  const [notes, setNotes] = useState<AppNotification[]>([])
  const bellRef = useRef<HTMLDivElement | null>(null)

  const visible = items.filter((i) => !i.admin || user?.role === 'admin')
  const unread = notes.filter((n) => !n.read).length

  const loadNotes = async () => {
    if (user) setNotes(await listNotifications(user.id))
  }

  useEffect(() => {
    void loadNotes()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user])

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (bellRef.current && !bellRef.current.contains(e.target as Node)) setBell(false)
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [])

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
      <div className="min-h-0 flex-1 overflow-y-auto no-scrollbar">{nav}</div>
      <div className="flex flex-col gap-3">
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
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-e border-white/10 bg-navy-950/60 p-4 backdrop-blur-xl lg:block">
        {sidebarInner}
      </aside>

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
          <div className="hidden min-w-0 flex-1 items-center gap-2 text-xs font-semibold text-ink-500 lg:flex">
            <Icon name="grid" className="h-4 w-4" />
            <span>{t('n.workspace')}</span>
            <span className="text-ink-600">/</span>
            <span className="truncate text-ink-300">{user?.name}</span>
          </div>
          <div className="ms-auto flex items-center gap-2">
            <button type="button" onClick={toggle} className="btn-ghost !px-3 !py-2" title={t('c.language')}>
              <Icon name="globe" className="h-4 w-4" />
              <span className="text-xs font-bold">{locale === 'ar' ? 'EN' : 'ع'}</span>
            </button>

            <div className="relative" ref={bellRef}>
              <button type="button" onClick={() => setBell((v) => !v)} className="btn-ghost relative !px-2.5 !py-2" aria-label={t('nt.title')}>
                <Icon name="alert" className="h-4 w-4" />
                {unread > 0 ? (
                  <span className="absolute -end-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-brand-500 px-1 text-[9px] font-black text-white">{unread}</span>
                ) : null}
              </button>
              {bell ? (
                <div className="absolute end-0 top-11 z-50 w-80 animate-rise overflow-hidden rounded-2xl border border-white/10 bg-navy-800 shadow-card">
                  <div className="flex items-center justify-between border-b border-white/10 px-3 py-2">
                    <p className="text-xs font-black text-ink-100">{t('nt.title')}</p>
                    <button
                      type="button"
                      className="text-[10px] font-bold text-brand-300 hover:text-brand-400"
                      onClick={async () => {
                        if (user) await markAllNotificationsRead(user.id)
                        void loadNotes()
                      }}
                    >
                      {t('nt.markAll')}
                    </button>
                  </div>
                  <div className="max-h-72 overflow-y-auto">
                    {notes.length === 0 ? (
                      <p className="px-3 py-6 text-center text-[11px] text-ink-500">{t('nt.empty')}</p>
                    ) : (
                      notes.slice(0, 12).map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={async () => {
                            if (user) await markNotificationRead(user.id, n.id)
                            void loadNotes()
                          }}
                          className={cn('flex w-full flex-col gap-0.5 border-b border-white/5 px-3 py-2.5 text-start hover:bg-white/[0.04]', !n.read && 'bg-brand-500/[0.06]')}
                        >
                          <span className="flex items-center gap-1.5 text-[11px] font-bold text-ink-100">
                            {!n.read ? <span className="h-1.5 w-1.5 rounded-full bg-brand-400" /> : null}
                            {n.title}
                          </span>
                          <span className="text-[10px] leading-relaxed text-ink-500">{n.message}</span>
                          <span className="text-[9px] text-ink-600">{formatDateTime(n.createdAt, locale)}</span>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              ) : null}
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-2 py-1.5">
              <Avatar name={user?.name ?? 'M'} url={user?.avatarUrl} />
              <span className="hidden flex-col leading-tight sm:flex">
                <span className="max-w-[9rem] truncate text-[11px] font-bold text-ink-100">{user?.name}</span>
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
