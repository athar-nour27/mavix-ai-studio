/**
 * Data facade: Firestore when a Firebase project is configured AND a Firebase
 * session exists, otherwise the local provider. Every call falls back to local
 * storage if the network or Firestore fails, so the app keeps working offline.
 *
 * The local provider stays the source of truth for the UI contract; the remote
 * provider must return the same shapes.
 */
import * as local from './repo'
import { firebaseConfig, isFirebaseConfigured } from './firebase'
import type { Project } from './types'

type Remote = typeof import('./firebase/impl')
let remote: Remote | null = null
let uid = ''

export async function initCloud(): Promise<void> {
  if (!isFirebaseConfigured() || remote) return
  const mod = await import('./firebase/impl')
  mod.initFirebase(firebaseConfig)
  remote = mod
}

export function cloudUid(): string {
  return uid
}

export function setCloudUid(next: string): void {
  uid = next
}

export function cloudActive(): boolean {
  return Boolean(remote && uid)
}

function mapProject(row: Record<string, unknown>): Project {
  return {
    id: String(row.id ?? ''),
    userId: String(row.user_id ?? row.userId ?? ''),
    name: String(row.title ?? row.name ?? 'Untitled'),
    description: String(row.description ?? ''),
    tags: (row.tags as string[]) ?? [],
    category: (row.category as Project['category']) ?? 'other',
    thumbnailUrl: (row.thumbnail_url as string) ?? undefined,
    favorite: Boolean(row.favorite ?? false),
    status: (row.status as Project['status']) ?? 'active',
    createdAt: String(row.created_at ?? new Date().toISOString()),
    updatedAt: String(row.updated_at ?? new Date().toISOString()),
  }
}

export async function listProjects(userId: string, includeArchived = true): Promise<Project[]> {
  if (cloudActive()) {
    try {
      const rows = await (remote as Remote).fbList<Record<string, unknown>>('projects')
      return rows.map(mapProject).filter((p) => includeArchived || p.status === 'active')
    } catch {
      /* offline: fall back to the local mirror */
    }
  }
  return local.listProjects(userId, includeArchived)
}

export async function createProject(
  userId: string,
  input: { name: string; description?: string; tags?: string[]; category?: Project['category']; thumbnailUrl?: string },
): Promise<Project> {
  if (cloudActive()) {
    try {
      const id = await (remote as Remote).fbCreate('projects', {
        title: input.name,
        description: input.description ?? '',
        tags: input.tags ?? [],
        category: input.category ?? 'other',
        thumbnail_url: input.thumbnailUrl ?? '',
        favorite: false,
        status: 'active',
      })
      return {
        id,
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
    } catch {
      /* fall through */
    }
  }
  return local.createProject(userId, input)
}

export async function updateProject(userId: string, id: string, patch: Partial<Project>): Promise<Project> {
  if (cloudActive()) {
    try {
      await (remote as Remote).fbUpdate('projects', id, {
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
      await (remote as Remote).fbDelete('projects', id)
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
