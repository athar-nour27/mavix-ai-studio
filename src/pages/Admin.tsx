import { useEffect, useState } from 'react'
import { useAuth } from '../lib/auth'
import { useI18n } from '../lib/i18n'
import { deleteUserData, globalStats, listUsers, setUserRole } from '../lib/repo'
import type { User } from '../lib/types'
import { Icon } from '../components/Icons'
import { Badge, Empty, useToast } from '../components/UI'
import { formatDate, formatDateTime } from '../lib/utils'

export default function Admin() {
  const { user } = useAuth()
  const { t, locale } = useI18n()
  const toast = useToast()
  const [users, setUsers] = useState<User[]>([])
  const [stats, setStats] = useState({ users: 0, projects: 0, content: 0, plan: 0 })

  const load = async () => {
    const [u, s] = await Promise.all([listUsers(), globalStats()])
    setUsers(u)
    setStats(s)
  }

  useEffect(() => {
    void load()
  }, [])

  if (user?.role !== 'admin') {
    return (
      <div className="card p-8 text-center">
        <Icon name="lock" className="mx-auto h-8 w-8 text-ink-500" />
        <p className="mt-3 text-sm font-bold text-ink-300">{t('ad.noAccess')}</p>
      </div>
    )
  }

  const toggleRole = async (target: User) => {
    if (target.id === user.id) {
      toast.push(t('c.error'), 'err')
      return
    }
    await setUserRole(target.id, target.role === 'admin' ? 'user' : 'admin')
    await load()
  }

  const remove = async (target: User) => {
    if (target.id === user.id) return
    if (!window.confirm(t('ad.delConfirm'))) return
    await deleteUserData(target.id)
    await load()
    toast.push(t('c.saved'))
  }

  const tiles = [
    { label: 'ad.users', value: stats.users, icon: 'users' },
    { label: 'd.projects', value: stats.projects, icon: 'folder' },
    { label: 'd.content', value: stats.content, icon: 'file' },
    { label: 'd.planned', value: stats.plan, icon: 'calendar' },
  ]

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-black text-ink-100 sm:text-2xl">{t('ad.title')}</h1>
        <p className="mt-1 text-xs text-ink-500">{t('ad.sub')}</p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {tiles.map((tile) => (
          <div key={tile.label} className="stat-tile">
            <div className="flex items-center justify-between">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-electric-500/10 text-electric-300">
                <Icon name={tile.icon} className="h-4 w-4" />
              </span>
              <span className="font-display text-2xl font-bold text-ink-100">{tile.value}</span>
            </div>
            <p className="text-[11px] font-bold text-ink-500">{t(tile.label)}</p>
          </div>
        ))}
      </div>

      <div className="card overflow-hidden">
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
          <h2 className="text-sm font-black text-ink-100">{t('ad.users')}</h2>
          <Badge tone="muted">{users.length}</Badge>
        </div>
        {users.length === 0 ? (
          <Empty icon="users" title={t('l.empty')} />
        ) : (
          <div className="divide-y divide-white/5">
            {users.map((u) => (
              <div key={u.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand-grad text-xs font-black text-white">
                  {u.name.slice(0, 1).toUpperCase()}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold text-ink-100">
                    {u.name} {u.id === user.id ? <span className="text-[10px] text-ink-500">({t('c.today') === 'Today' ? 'you' : 'أنت'})</span> : null}
                  </p>
                  <p className="truncate text-[10px] text-ink-500">{u.email}</p>
                </div>
                <div className="hidden flex-col items-end text-[10px] text-ink-500 sm:flex">
                  <span>{t('ad.created')}: {formatDate(u.createdAt, locale)}</span>
                  <span>{t('ad.last')}: {u.lastLoginAt ? formatDateTime(u.lastLoginAt, locale) : '—'}</span>
                </div>
                <Badge tone={u.role === 'admin' ? 'brand' : 'muted'}>{u.role === 'admin' ? t('c.admin') : t('c.user')}</Badge>
                <div className="flex gap-1">
                  <button type="button" className="btn-ghost !px-2 !py-1 text-[10px]" onClick={() => toggleRole(u)} disabled={u.id === user.id}>
                    {u.role === 'admin' ? t('ad.makeUser') : t('ad.makeAdmin')}
                  </button>
                  <button type="button" className="btn-danger !px-2 !py-1 text-[10px]" onClick={() => remove(u)} disabled={u.id === user.id}>
                    <Icon name="trash" className="h-3 w-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <p className="rounded-xl border border-white/10 bg-navy-950/40 p-3 text-[10px] leading-relaxed text-ink-500">
        <Icon name="shield" className="mb-1 h-3.5 w-3.5 text-brand-300" />
        {t('st.storageNote')}
      </p>
    </div>
  )
}
