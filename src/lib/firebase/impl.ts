/**
 * Firebase implementation of the auth + data contract (NOT imported by the app yet).
 *
 * It is written but not wired in: `src/lib/firebase.ts` reports
 * isFirebaseConfigured() === false until the six VITE_FIREBASE_* values exist,
 * and nothing here runs until `provider.ts` switches over. Keeping it out of the
 * import graph means the shipped bundle carries no Firebase code today.
 */
import { initializeApp, type FirebaseApp } from 'firebase/app'
import {
  createUserWithEmailAndPassword,
  deleteUser,
  getAuth,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updatePassword,
  updateProfile,
  type Auth,
  type User as FbUser,
} from 'firebase/auth'
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  limit as fbLimit,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
  type Firestore,
} from 'firebase/firestore'
import type { FirebaseConfig } from '../firebase'

let app: FirebaseApp | null = null
let auth: Auth | null = null
let db: Firestore | null = null

export function initFirebase(config: FirebaseConfig): { auth: Auth; db: Firestore } {
  if (!app) app = initializeApp(config)
  auth = auth ?? getAuth(app)
  db = db ?? getFirestore(app)
  return { auth, db }
}

function need(): { auth: Auth; db: Firestore } {
  if (!auth || !db) throw new Error('firebase-not-initialised')
  return { auth, db }
}

/* ------------------------------- auth ------------------------------- */

export async function fbRegister(name: string, email: string, password: string): Promise<FbUser> {
  const { auth: a, db: d } = need()
  const cred = await createUserWithEmailAndPassword(a, email, password)
  await updateProfile(cred.user, { displayName: name })
  await sendEmailVerification(cred.user)
  await addDoc(collection(d, 'profiles'), {
    user_id: cred.user.uid,
    full_name: name,
    avatar_url: '',
    preferred_language: 'ar',
    created_at: serverTimestamp(),
    updated_at: serverTimestamp(),
  })
  return cred.user
}

export async function fbLogin(email: string, password: string, persist = true): Promise<FbUser> {
  const { auth: a } = need()
  if (!persist) await a.setPersistence({ type: 'SESSION' as never }).catch(() => undefined)
  const cred = await signInWithEmailAndPassword(a, email, password)
  return cred.user
}

export const fbLogout = async (): Promise<void> => signOut(need().auth)
export const fbResetPassword = async (email: string): Promise<void> => sendPasswordResetEmail(need().auth, email)
export const fbResendVerification = async (): Promise<void> => {
  const user = need().auth.currentUser
  if (user) await sendEmailVerification(user)
}
export const fbChangePassword = async (next: string): Promise<void> => {
  const user = need().auth.currentUser
  if (!user) throw new Error('not-signed-in')
  await updatePassword(user, next)
}
export const fbDeleteAccount = async (): Promise<void> => {
  const user = need().auth.currentUser
  if (!user) throw new Error('not-signed-in')
  await deleteUser(user)
}
export const fbOnAuth = (cb: (u: FbUser | null) => void): (() => void) => onAuthStateChanged(need().auth, cb)

/* ------------------------------- data ------------------------------- */

const owned = <T extends object>(row: T) => ({ ...row, user_id: need().auth.currentUser?.uid ?? '' })

export async function fbList<T>(name: string): Promise<T[]> {
  const { db: d, auth: a } = need()
  const uid = a.currentUser?.uid
  if (!uid) return []
  const snap = await getDocs(query(collection(d, name), where('user_id', '==', uid), orderBy('updated_at', 'desc'), fbLimit(200)))
  return snap.docs.map((row) => ({ id: row.id, ...row.data() }) as T)
}

export async function fbCreate<T extends object>(name: string, data: T): Promise<string> {
  const { db: d } = need()
  const ref = await addDoc(collection(d, name), { ...owned(data), created_at: serverTimestamp(), updated_at: serverTimestamp() })
  return ref.id
}

export async function fbUpdate(name: string, id: string, patch: Record<string, unknown>): Promise<void> {
  const { db: d, auth: a } = need()
  const ref = doc(d, name, id)
  const snap = await getDoc(ref)
  if (!snap.exists() || snap.data().user_id !== a.currentUser?.uid) throw new Error('not-found-or-forbidden')
  await updateDoc(ref, { ...patch, updated_at: serverTimestamp() })
}

export async function fbDelete(name: string, id: string): Promise<void> {
  const { db: d, auth: a } = need()
  const ref = doc(d, name, id)
  const snap = await getDoc(ref)
  if (!snap.exists() || snap.data().user_id !== a.currentUser?.uid) throw new Error('not-found-or-forbidden')
  await deleteDoc(ref)
}

/** Synchronous read of the current Firebase user, for first paint. */
export function authCurrent(): FbUser | null {
  return auth?.currentUser ?? null
}
