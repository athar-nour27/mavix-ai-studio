import { all, getOne, put, remove } from './idb'
import { uid } from './crypto'
import type { AppNotification, ContentItem, Favorite, FavoriteType, NotificationType, PlanItem, PlanStatus, Project, ProjectCategory, Role, UsageRecord, User } from './types'

const now = () => new Date().toISOString()

/** Every read below filters by userId — the single place user isolation is enforced. */
async function owned<T extends { id: string; userId: string }>(store: 'projects' | 'content' | 'plan', id: string, userId: string): Promise<T> {
  const row = await getOne<T>(store, id)
  if (!row || row.userId !== userId) throw new Error('not-found-or-forbidden')
  return row
}

function normalizeProject(p: Project): Project {
  return {
    ...p,
    category: p.category ?? 'other',
    tags: p.tags ?? [],
    favorite: p.favorite ?? false,
    description: p.description ?? '',
  }
}

export async function listProjects(userId: string, includeArchived = true): Promise<Project[]> {
  const rows = (await all<Project>('projects')).filter((p) => p.userId === userId).map(normalizeProject)
  return rows
    .filter((p) => includeArchived || p.status === 'active')
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
}

export async function getProject(userId: string, id: string): Promise<Project> {
  return normalizeProject(await owned<Project>('projects', id, userId))
}

export async function createProject(
  userId: string,
  input: { name: string; description?: string; tags?: string[]; category?: ProjectCategory; thumbnailUrl?: string },
): Promise<Project> {
  const ts = now()
  const project: Project = {
    id: uid('prj'),
    userId,
    name: input.name.trim() || 'Untitled',
    description: (input.description ?? '').trim(),
    tags: input.tags ?? [],
    category: input.category ?? 'other',
    thumbnailUrl: input.thumbnailUrl,
    favorite: false,
    status: 'active',
    createdAt: ts,
    updatedAt: ts,
  }
  return put('projects', project)
}

export async function updateProject(userId: string, id: string, patch: Partial<Omit<Project, 'id' | 'userId'>>): Promise<Project> {
  const existing = await owned<Project>('projects', id, userId)
  const updated: Project = { ...existing, ...patch, updatedAt: now() }
  return put('projects', updated)
}

export async function deleteProject(userId: string, id: string): Promise<void> {
  await owned<Project>('projects', id, userId)
  const content = (await all<ContentItem>('content')).filter((c) => c.userId === userId && c.projectId === id)
  const plan = (await all<PlanItem>('plan')).filter((p) => p.userId === userId && p.projectId === id)
  const favs = (await all<Favorite>('favorites')).filter((f) => f.userId === userId && f.itemType === 'project' && f.itemId === id)
  await Promise.all([
    ...content.map((c) => remove('content', c.id)),
    ...plan.map((p) => remove('plan', p.id)),
    ...favs.map((f) => remove('favorites', f.id)),
  ])
  await remove('projects', id)
}

export async function listContent(userId: string, projectId?: string): Promise<ContentItem[]> {
  return (await all<ContentItem>('content'))
    .filter((c) => c.userId === userId && (!projectId || c.projectId === projectId))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
}

export async function saveContent(
  userId: string,
  input: { id?: string; title: string; body: string; projectId?: string; kind?: ContentItem['kind'] },
): Promise<ContentItem> {
  const ts = now()
  if (input.id) {
    const existing = await owned<ContentItem>('content', input.id, userId)
    const updated: ContentItem = {
      ...existing,
      title: input.title,
      body: input.body,
      projectId: input.projectId ?? existing.projectId,
      kind: input.kind ?? existing.kind,
      updatedAt: ts,
    }
    return put('content', updated)
  }
  const item: ContentItem = {
    id: uid('cnt'),
    userId,
    projectId: input.projectId,
    kind: input.kind ?? 'draft',
    title: input.title.trim() || 'Untitled',
    body: input.body,
    createdAt: ts,
    updatedAt: ts,
  }
  return put('content', item)
}

export async function deleteContent(userId: string, id: string): Promise<void> {
  await owned<ContentItem>('content', id, userId)
  await remove('content', id)
}

export async function listPlan(userId: string): Promise<PlanItem[]> {
  return (await all<PlanItem>('plan')).filter((p) => p.userId === userId).sort((a, b) => a.date.localeCompare(b.date))
}

export async function upsertPlan(
  userId: string,
  input: { id?: string; title: string; platform: string; date: string; status: PlanStatus; notes?: string; projectId?: string },
): Promise<PlanItem> {
  if (input.id) {
    const existing = await owned<PlanItem>('plan', input.id, userId)
    return put('plan', { ...existing, ...input, title: input.title.trim() || existing.title })
  }
  const item: PlanItem = {
    id: uid('plan'),
    userId,
    title: input.title.trim() || 'Untitled',
    platform: input.platform,
    date: input.date,
    status: input.status,
    notes: input.notes,
    projectId: input.projectId,
    createdAt: now(),
  }
  return put('plan', item)
}

export async function deletePlan(userId: string, id: string): Promise<void> {
  await owned<PlanItem>('plan', id, userId)
  await remove('plan', id)
}

export async function logUsage(
  userId: string,
  kind: string,
  detail: string,
  extra?: { tool?: string; status?: 'success' | 'error'; projectId?: string; credits?: number; meta?: Record<string, unknown> },
): Promise<void> {
  const record: UsageRecord = {
    id: uid('use'),
    userId,
    kind,
    detail,
    createdAt: now(),
    tool: extra?.tool ?? kind,
    status: extra?.status ?? 'success',
    projectId: extra?.projectId,
    credits: extra?.credits ?? 0,
    meta: extra?.meta,
  }
  await put('usage', record)
}

/* ---------------- favorites ---------------- */

export async function listFavorites(userId: string): Promise<Favorite[]> {
  return (await all<Favorite>('favorites')).filter((f) => f.userId === userId).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

export async function isFavorite(userId: string, itemType: FavoriteType, itemId: string): Promise<boolean> {
  return (await listFavorites(userId)).some((f) => f.itemType === itemType && f.itemId === itemId)
}

/** Adds or removes a favorite and returns the new state. */
export async function toggleFavorite(userId: string, itemType: FavoriteType, itemId: string): Promise<boolean> {
  const existing = (await listFavorites(userId)).find((f) => f.itemType === itemType && f.itemId === itemId)
  if (existing) {
    await remove('favorites', existing.id)
    return false
  }
  await put('favorites', { id: uid('fav'), userId, itemType, itemId, createdAt: now() } as Favorite)
  return true
}

/* ---------------- notifications ---------------- */

export async function listNotifications(userId: string): Promise<AppNotification[]> {
  return (await all<AppNotification>('notifications')).filter((n) => n.userId === userId).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

export async function addNotification(
  userId: string,
  input: { title: string; message: string; type?: NotificationType },
): Promise<AppNotification> {
  const item: AppNotification = {
    id: uid('ntf'),
    userId,
    title: input.title,
    message: input.message,
    type: input.type ?? 'system',
    read: false,
    createdAt: now(),
  }
  return put('notifications', item)
}

export async function markNotificationRead(userId: string, id: string): Promise<void> {
  const row = await getOne<AppNotification>('notifications', id)
  if (!row || row.userId !== userId) throw new Error('not-found-or-forbidden')
  await put('notifications', { ...row, read: true })
}

export async function markAllNotificationsRead(userId: string): Promise<void> {
  const rows = await listNotifications(userId)
  await Promise.all(rows.filter((r) => !r.read).map((r) => put('notifications', { ...r, read: true })))
}

export async function deleteNotification(userId: string, id: string): Promise<void> {
  const row = await getOne<AppNotification>('notifications', id)
  if (!row || row.userId !== userId) throw new Error('not-found-or-forbidden')
  await remove('notifications', id)
}

export async function listUsage(userId: string, limit = 20): Promise<UsageRecord[]> {
  return (await all<UsageRecord>('usage'))
    .filter((u) => u.userId === userId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, limit)
}

export async function countUsage(userId: string): Promise<number> {
  return (await all<UsageRecord>('usage')).filter((u) => u.userId === userId).length
}

export async function listUsers(): Promise<User[]> {
  return (await all<User>('users')).sort((a, b) => a.createdAt.localeCompare(b.createdAt))
}

export async function setUserRole(userId: string, role: Role): Promise<void> {
  const user = await getOne<User>('users', userId)
  if (!user) throw new Error('not-found')
  await put('users', { ...user, role })
}

export async function deleteUserData(userId: string): Promise<void> {
  const projects = (await all<Project>('projects')).filter((p) => p.userId === userId)
  const content = (await all<ContentItem>('content')).filter((c) => c.userId === userId)
  const plan = (await all<PlanItem>('plan')).filter((p) => p.userId === userId)
  const usage = (await all<UsageRecord>('usage')).filter((u) => u.userId === userId)
  const sessions = (await all<{ id: string; userId: string }>('sessions')).filter((s) => s.userId === userId)
  const favs = (await all<Favorite>('favorites')).filter((f) => f.userId === userId)
  const notes = (await all<AppNotification>('notifications')).filter((n) => n.userId === userId)
  await Promise.all([
    ...projects.map((p) => remove('projects', p.id)),
    ...content.map((c) => remove('content', c.id)),
    ...plan.map((p) => remove('plan', p.id)),
    ...usage.map((u) => remove('usage', u.id)),
    ...sessions.map((s) => remove('sessions', s.id)),
    ...favs.map((f) => remove('favorites', f.id)),
    ...notes.map((n) => remove('notifications', n.id)),
  ])
  await remove('users', userId)
}

export async function globalStats() {
  const [users, projects, content, plan] = await Promise.all([
    all<User>('users'),
    all<Project>('projects'),
    all<ContentItem>('content'),
    all<PlanItem>('plan'),
  ])
  return { users: users.length, projects: projects.length, content: content.length, plan: plan.length }
}
