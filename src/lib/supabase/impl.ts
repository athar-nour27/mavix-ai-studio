import { createClient, type SupabaseClient, type User as SbUser } from '@supabase/supabase-js'
import { supabasePublishableKey, supabaseUrl } from '../supabase'

let client: SupabaseClient | null = null

export function sb(): SupabaseClient {
  if (!client) {
    client = createClient(supabaseUrl, supabasePublishableKey, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
    })
  }
  return client
}

/* ------------------------------- auth ------------------------------- */

export interface SbProfile {
  id: string
  email: string
  name: string
  role: 'admin' | 'user'
  createdAt: string
  avatarUrl?: string
}

export async function sbRegister(name: string, email: string, password: string): Promise<SbUser> {
  const { data, error } = await sb().auth.signUp({ email, password, options: { data: { full_name: name } } })
  if (error) throw error
  if (!data.user) throw new Error('signup-failed')
  // profiles row is created by a trigger (see supabase/schema.sql); upsert covers the case where it is not.
  await sb()
    .from('profiles')
    .upsert({ id: data.user.id, email, full_name: name, preferred_language: 'ar' }, { onConflict: 'id' })
    .then(() => undefined, () => undefined)
  return data.user
}

export async function sbLogin(email: string, password: string): Promise<SbUser> {
  const { data, error } = await sb().auth.signInWithPassword({ email, password })
  if (error) throw error
  if (!data.user) throw new Error('login-failed')
  return data.user
}

export const sbLogout = async (): Promise<void> => {
  await sb().auth.signOut()
}

export const sbResetPassword = async (email: string): Promise<void> => {
  const { error } = await sb().auth.resetPasswordForEmail(email, { redirectTo: window.location.origin })
  if (error) throw error
}

export const sbChangePassword = async (next: string): Promise<void> => {
  const { error } = await sb().auth.updateUser({ password: next })
  if (error) throw error
}

export async function sbCurrentUser(): Promise<SbUser | null> {
  const { data } = await sb().auth.getUser()
  return data.user ?? null
}

export function sbOnAuth(cb: (user: SbUser | null) => void): () => void {
  const { data } = sb().auth.onAuthStateChange((_event, session) => cb(session?.user ?? null))
  return () => data.subscription.unsubscribe()
}

/* ------------------------------- data ------------------------------- */

export async function sbList<T>(table: string, orderBy = 'updated_at'): Promise<T[]> {
  const { data: userData } = await sb().auth.getUser()
  const uid = userData.user?.id
  if (!uid) return []
  const { data, error } = await sb().from(table).select('*').eq('user_id', uid).order(orderBy, { ascending: false }).limit(500)
  if (error) throw error
  return (data ?? []) as T[]
}

export async function sbCreate(table: string, row: Record<string, unknown>): Promise<string> {
  const { data: userData } = await sb().auth.getUser()
  const uid = userData.user?.id
  if (!uid) throw new Error('not-signed-in')
  const { data, error } = await sb().from(table).insert({ ...row, user_id: uid }).select('id').single()
  if (error) throw error
  return String((data as { id: string }).id)
}

export async function sbUpdate(table: string, id: string, patch: Record<string, unknown>): Promise<void> {
  const { error } = await sb().from(table).update({ ...patch, updated_at: new Date().toISOString() }).eq('id', id)
  if (error) throw error
}

export async function sbDelete(table: string, id: string): Promise<void> {
  const { error } = await sb().from(table).delete().eq('id', id)
  if (error) throw error
}

export async function sbUpsertProfile(patch: Record<string, unknown>): Promise<void> {
  const { data: userData } = await sb().auth.getUser()
  const uid = userData.user?.id
  if (!uid) throw new Error('not-signed-in')
  const { error } = await sb().from('profiles').upsert({ id: uid, ...patch })
  if (error) throw error
}
