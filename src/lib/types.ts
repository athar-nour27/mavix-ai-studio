export type Role = 'admin' | 'user'

export interface User {
  id: string
  email: string
  name: string
  role: Role
  passwordHash: string
  salt: string
  createdAt: string
  lastLoginAt?: string
  avatarUrl?: string
  preferredLanguage?: 'ar' | 'en'
  prefs?: { productUpdates: boolean; weeklyDigest: boolean }
}

export interface Session {
  id: string
  userId: string
  createdAt: string
}

export type ProjectCategory = 'images' | 'videos' | 'designs' | 'writing' | 'audio' | 'other'

export interface Project {
  id: string
  userId: string
  name: string
  description: string
  tags: string[]
  category: ProjectCategory
  thumbnailUrl?: string
  favorite: boolean
  status: 'active' | 'archived'
  createdAt: string
  updatedAt: string
}

export interface ContentItem {
  id: string
  userId: string
  projectId?: string
  kind: 'draft' | 'template' | 'note'
  title: string
  body: string
  createdAt: string
  updatedAt: string
}

export type PlanStatus = 'idea' | 'draft' | 'scheduled' | 'published'

export interface PlanItem {
  id: string
  userId: string
  projectId?: string
  title: string
  platform: string
  date: string
  status: PlanStatus
  notes?: string
  createdAt: string
}

export interface UsageRecord {
  id: string
  userId: string
  kind: string
  detail: string
  createdAt: string
  tool?: string
  status?: 'success' | 'error'
  projectId?: string
  credits?: number
  meta?: Record<string, unknown>
}

export type FavoriteType = 'tool' | 'project'

export interface Favorite {
  id: string
  userId: string
  itemType: FavoriteType
  itemId: string
  createdAt: string
}

export type NotificationType = 'welcome' | 'project' | 'profile' | 'system' | 'announcement'

export interface AppNotification {
  id: string
  userId: string
  title: string
  message: string
  type: NotificationType
  read: boolean
  createdAt: string
}

export type Locale = 'ar' | 'en'
