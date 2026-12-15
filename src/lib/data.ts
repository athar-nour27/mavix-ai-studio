/**
 * Data facade.
 *
 * When Supabase is configured AND a Supabase session exists, reads/writes go to
 * Postgres through the publishable key (RLS decides what a user may touch).
 * Anything else — no session, network failure, quota error — falls back to the
 * local provider so the app keeps working offline instead of dying.
 */
import * as local from './repo'
import { isSupabaseConfigured } from './supabase'
import type { Project } from './types'

type Sb = typeof import('./supabase/impl')
let remote: Sb | null = null

export async function initCloud(): Promise<void> {
  if (!isSupabaseConfigured() || remote) return
  remote = await import('./supabase/impl')
}

export function cloudActive(): boolean {
  return Boolean(remote)
}

function mapProject(row: Record<string, unknown>): Project {
  return {
    id: String(row.id ?? ''),
    userId: String(row.user_id ?? ''),
    name: String(row.title ?? 'Untitled'),
    description: String(row.description ?? ''),
    tags: (row.tags as string[]) ?? [],
    category: (row.category as Project['category']) ?? 'other',
    thumbnailUrl: (row.thumbnail_url as string) || undefined,
    favorite: Boolean(row.favorite ?? false),
    status: (row.status as Project['status']) ?? 'active',
    createdAt: String(row.created_at ?? new Date().toISOString()),
    updatedAt: String(row.updated_at ?? new Date().toISOString()),
  }
}

export async function listProjects(userId: string, includeArchived = true): Promise<Project[]> {
  if (cloudActive()) {
    try {
      const rows = await (remote as Sb).sbList<Record<string, unknown>>('projects')
      if (rows.length || (await local.listProjects(userId)).length === 0) {
        return rows.map(mapProject).filter((p) => includeArchived || p.status === 'active')
      }
    } catch {
      /* offline or not provisioned: use the local mirror */
    }
  }
  return local.listProjects(userId, includeArchived)
}

export async function createProject(
  userId: string,
  input: { name: string; description?: string; tags?: string[]; category?: Project['category']; thumbnailUrl?: string },
): Promise<Project> {
  const draft: Project = {
    id: '',
    userId,
    name: input.name,
    description: input.description ?? '',
    tags: input.tags ?? [],
    category: input.category ?? 'other',
    thumbnailUrl: input.thumbnailUrl,
    favorite: false,
    status: 'active',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
  if (cloudActive()) {
    try {
      const id = await (remote as Sb).sbCreate('projects', {
        title: input.name,
        description: draft.description,
        tags: draft.tags,
        category: draft.category,
        thumbnail_url: draft.thumbnailUrl ?? null,
        favorite: false,
        status: 'active',
      })
      return { ...draft, id }
    } catch {
      /* fall through */
    }
  }
  return local.createProject(userId, input)
}

export async function updateProject(userId: string, id: string, patch: Partial<Project>): Promise<Project> {
  if (cloudActive()) {
    try {
      await (remote as Sb).sbUpdate('projects', id, {
        ...(patch.name !== undefined ? { title: patch.name } : {}),
        ...(patch.description !== undefined ? { description: patch.description } : {}),
        ...(patch.tags !== undefined ? { tags: patch.tags } : {}),
        ...(patch.category !== undefined ? { category: patch.category } : {}),
        ...(patch.thumbnailUrl !== undefined ? { thumbnail_url: patch.thumbnailUrl } : {}),
        ...(patch.favorite !== undefined ? { favorite: patch.favorite } : {}),
      })
    } catch {
      /* fall through */
    }
  }
  return local.updateProject(userId, id, patch)
}

export async function deleteProject(userId: string, id: string): Promise<void> {
  if (cloudActive()) {
    try {
      await (remote as Sb).sbDelete('projects', id)
    } catch {
      /* fall through */
    }
  }
  await local.deleteProject(userId, id)
}

export const listContent = local.listContent
export const saveContent = local.saveContent
export const deleteContent = local.deleteContent
export const listPlan = local.listPlan
export const upsertPlan = local.upsertPlan
export const deletePlan = local.deletePlan
export const listFavorites = local.listFavorites
export const toggleFavorite = local.toggleFavorite
export const listNotifications = local.listNotifications
export const addNotification = local.addNotification
export const markNotificationRead = local.markNotificationRead
export const markAllNotificationsRead = local.markAllNotificationsRead
export const deleteNotification = local.deleteNotification
export const logUsage = local.logUsage
export const listUsage = local.listUsage
export const countUsage = local.countUsage
export const listUsers = local.listUsers
export const setUserRole = local.setUserRole
export const deleteUserData = local.deleteUserData
export const globalStats = local.globalStats
