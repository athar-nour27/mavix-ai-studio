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
}

export interface Session {
  id: string
  userId: string
  createdAt: string
}

export interface Project {
  id: string
  userId: string
  name: string
  description: string
  tags: string[]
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
  meta?: Record<string, unknown>
}

export type Locale = 'ar' | 'en'
