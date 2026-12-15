import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { all, getOne, put, remove } from './idb'
import { hashPassword, randomToken, safeEqual, uid } from './crypto'
import { addNotification, deleteUserData } from './repo'
import type { Locale, Role, Session, User } from './types'

const SESSION_KEY = 'mavix.session'
export type AuthErrorCode = 'email' | 'weak' | 'exists' | 'name' | 'credentials' | 'generic'

interface AuthValue {
  user: User | null
  loading: boolean
  register: (name: string, email: string, password: string) => Promise<User>
  login: (email: string, password: string, remember?: boolean) => Promise<User>
  logout: () => Promise<void>
  updateProfile: (patch: { name?: string; avatarUrl?: string; preferredLanguage?: Locale; prefs?: User['prefs'] }) => Promise<void>
  changePassword: (current: string, next: string) => Promise<void>
  deleteAccount: () => Promise<void>
  refresh: () => Promise<void>
}

const AuthCtx = createContext<AuthValue | null>(null)
const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const norm = (e: string) => e.trim().toLowerCase()

function sessionStore(remember: boolean): Storage {
  return remember ? localStorage : sessionStorage
}

async function startSession(userId: string, remember = true): Promise<void> {
  const session: Session = { id: randomToken(), userId, createdAt: new Date().toISOString() }
  await put('sessions', session)
  sessionStore(remember).setItem(SESSION_KEY, session.id)
  if (!remember) localStorage.removeItem(SESSION_KEY)
}

function readToken(): string | null {
  return localStorage.getItem(SESSION_KEY) ?? sessionStorage.getItem(SESSION_KEY)
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  const bootstrap = useCallback(async () => {
    try {
      const token = readToken()
      if (!token) return
      const session = await getOne<Session>('sessions', token)
      if (!session) {
        localStorage.removeItem(SESSION_KEY)
        return
      }
      const found = await getOne<User>('users', session.userId)
      if (found) setUser(found)
      else localStorage.removeItem(SESSION_KEY)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void bootstrap()
  }, [bootstrap])

  const register = useCallback(async (name: string, email: string, password: string) => {
    const cleanName = name.trim()
    const cleanEmail = norm(email)
    if (!cleanName) throw new Error('name')
    if (!emailRe.test(cleanEmail)) throw new Error('email')
    if (password.length < 8) throw new Error('weak')
    const users = await all<User>('users')
    if (users.some((u) => u.email === cleanEmail)) throw new Error('exists')
    const { hash, salt } = await hashPassword(password)
    const role: Role = users.length === 0 ? 'admin' : 'user'
    const created: User = {
      id: uid('usr'),
      email: cleanEmail,
      name: cleanName,
      role,
      passwordHash: hash,
      salt,
      createdAt: new Date().toISOString(),
      lastLoginAt: new Date().toISOString(),
    }
    await put('users', created)
    await startSession(created.id, true)
    await addNotification(created.id, {
      title: 'مرحبًا بك في MAVIX / Welcome to MAVIX',
      message: 'حسابك جاهز. ابدأ مشروعك الأول من صفحة المشاريع.',
      type: 'welcome',
    })
    setUser(created)
    return created
  }, [])

  const login = useCallback(async (email: string, password: string, remember = true) => {
    const cleanEmail = norm(email)
    if (!emailRe.test(cleanEmail)) throw new Error('email')
    if (!password) throw new Error('credentials')
    const users = await all<User>('users')
    const found = users.find((u) => u.email === cleanEmail)
    if (!found) throw new Error('credentials')
    const { hash } = await hashPassword(password, found.salt)
    if (!safeEqual(hash, found.passwordHash)) throw new Error('credentials')
    const updated: User = { ...found, lastLoginAt: new Date().toISOString() }
    await put('users', updated)
    await startSession(updated.id, remember)
    setUser(updated)
    return updated
  }, [])

  const logout = useCallback(async () => {
    const token = readToken()
    if (token) await remove('sessions', token)
    localStorage.removeItem(SESSION_KEY)
    sessionStorage.removeItem(SESSION_KEY)
    setUser(null)
  }, [])

  const updateProfile = useCallback(
    async (patch: { name?: string; avatarUrl?: string; preferredLanguage?: Locale; prefs?: User['prefs'] }) => {
      if (!user) throw new Error('generic')
      const updated: User = { ...user, ...patch }
      await put('users', updated)
      await addNotification(user.id, { title: 'تم تحديث الملف الشخصي / Profile updated', message: 'بيانات حسابك اتحدثت.', type: 'profile' })
      setUser(updated)
    },
    [user],
  )

  const changePassword = useCallback(
    async (current: string, next: string) => {
      if (!user) throw new Error('generic')
      if (next.length < 8) throw new Error('weak')
      const check = await hashPassword(current, user.salt)
      if (!safeEqual(check.hash, user.passwordHash)) throw new Error('credentials')
      const { hash, salt } = await hashPassword(next)
      const updated: User = { ...user, passwordHash: hash, salt }
      await put('users', updated)
      setUser(updated)
      await addNotification(user.id, { title: 'تم تغيير كلمة المرور / Password changed', message: 'كلمة المرور الجديدة فعّالة الآن.', type: 'profile' })
    },
    [user],
  )

  const deleteAccount = useCallback(async () => {
    if (!user) throw new Error('generic')
    await deleteUserData(user.id)
    localStorage.removeItem(SESSION_KEY)
    sessionStorage.removeItem(SESSION_KEY)
    setUser(null)
  }, [user])

  const refresh = useCallback(async () => {
    if (!user) return
    const fresh = await getOne<User>('users', user.id)
    if (fresh) setUser(fresh)
  }, [user])

  const value = useMemo(
    () => ({ user, loading, register, login, logout, updateProfile, changePassword, deleteAccount, refresh }),
    [user, loading, register, login, logout, updateProfile, changePassword, deleteAccount, refresh],
  )
  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>
}

export function useAuth(): AuthValue {
  const ctx = useContext(AuthCtx)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
