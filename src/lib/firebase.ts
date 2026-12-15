/**
 * Firebase integration boundary — PREPARED, NOT ENABLED.
 *
 * Why it is not enabled: this project has no Firebase configuration values yet
 * (no project id, api key or app registration was provided). Creating a
 * Firebase project requires an account sign-in, which is out of scope for this
 * build, so the app runs on the local provider in ./repo.ts (IndexedDB) that
 * implements the exact same data model and per-user isolation.
 *
 * To enable Firebase:
 *   1. Create/choose the Firebase project (Auth + Firestore + Hosting).
 *   2. Add a Web App and copy the config into .env.local as VITE_FIREBASE_*.
 *   3. `npm i firebase`
 *   4. Implement the FirestoreProvider against the contract below and switch
 *      `dataProvider()` over when isFirebaseConfigured() is true.
 *   5. Deploy firestore.rules (see docs/FIREBASE_SETUP.md).
 *
 * Never put a service-role key or admin SDK credential in this file: everything
 * here ships to the browser. Access control lives in firestore.rules.
 */

export interface FirebaseConfig {
  apiKey: string
  authDomain: string
  projectId: string
  storageBucket?: string
  messagingSenderId?: string
  appId: string
}

const env = (import.meta as unknown as { env: Record<string, string | undefined> }).env ?? {}

export const firebaseConfig: FirebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY ?? '',
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN ?? '',
  projectId: env.VITE_FIREBASE_PROJECT_ID ?? '',
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET ?? '',
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID ?? '',
  appId: env.VITE_FIREBASE_APP_ID ?? '',
}

export function isFirebaseConfigured(): boolean {
  return Boolean(firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId)
}

/** Collection names — identical to the local stores and to supabase/schema.sql. */
export const collections = {
  profiles: 'profiles',
  projects: 'projects',
  savedContent: 'saved_content',
  planItems: 'plan_items',
  favorites: 'favorites',
  activityLogs: 'activity_logs',
  notifications: 'notifications',
} as const

/**
 * Contract every remote provider must satisfy. The local provider in ./repo.ts
 * implements the same operations with `userId` taken from the session; a
 * Firestore implementation must take it from `request.auth.uid` instead.
 */
export interface DataProvider {
  readonly kind: 'local' | 'firebase'
  listProjects(userId: string): Promise<unknown[]>
  createProject(userId: string, input: Record<string, unknown>): Promise<unknown>
  updateProject(userId: string, id: string, patch: Record<string, unknown>): Promise<unknown>
  deleteProject(userId: string, id: string): Promise<void>
  listFavorites(userId: string): Promise<unknown[]>
  toggleFavorite(userId: string, itemType: string, itemId: string): Promise<boolean>
  listNotifications(userId: string): Promise<unknown[]>
  logActivity(userId: string, kind: string, detail: string, extra?: Record<string, unknown>): Promise<void>
}

export function dataProviderKind(): 'local' | 'firebase' {
  return isFirebaseConfigured() ? 'firebase' : 'local'
}
