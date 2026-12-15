/**
 * Supabase client config (free tier).
 *
 * The publishable/anon key is a public client identifier and is meant to ship in
 * the browser; access control is enforced by Postgres RLS in supabase/schema.sql.
 * A service_role key must never appear in this file or anywhere in the frontend.
 */
export const supabaseUrl = 'https://flqudxpgleoqhzoocznl.supabase.co'
export const supabasePublishableKey = 'sb_publishable_3NbRTqRnzIJ4IaQBMo3wjw_STVDbHNo'

/**
 * Turned on only after the schema is applied to the project and the auth
 * redirect URLs are configured; until then the app runs on the local provider
 * so nothing half-configured can reach a user.
 */
export const supabaseReady = false

export function isSupabaseConfigured(): boolean {
  return supabaseReady && Boolean(supabaseUrl && supabasePublishableKey)
}

/** Table names — identical to the local stores and to supabase/schema.sql. */
export const tables = {
  profiles: 'profiles',
  projects: 'projects',
  savedContent: 'saved_content',
  planItems: 'plan_items',
  favorites: 'favorites',
  activityLogs: 'activity_logs',
  notifications: 'notifications',
} as const
