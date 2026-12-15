export type StoreName = 'users' | 'sessions' | 'projects' | 'content' | 'plan' | 'usage' | 'favorites' | 'notifications'

const DB_NAME = 'mavix-studio'
const DB_VERSION = 2
const STORES: StoreName[] = ['users', 'sessions', 'projects', 'content', 'plan', 'usage', 'favorites', 'notifications']

let dbPromise: Promise<IDBDatabase> | null = null

function openDb(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise
  dbPromise = new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is not available in this browser'))
      return
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION)
    req.onupgradeneeded = () => {
      const db = req.result
      for (const name of STORES) {
        if (!db.objectStoreNames.contains(name)) db.createObjectStore(name, { keyPath: 'id' })
      }
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error ?? new Error('Failed to open local database'))
  })
  return dbPromise
}

function run<T>(store: StoreName, mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest): Promise<T> {
  return openDb().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const tx = db.transaction(store, mode)
        const req = fn(tx.objectStore(store))
        req.onsuccess = () => resolve(req.result as T)
        req.onerror = () => reject(req.error ?? new Error('Local database error'))
      }),
  )
}

export async function all<T>(store: StoreName): Promise<T[]> {
  const rows = await run<T[]>(store, 'readonly', (s) => s.getAll())
  return rows ?? []
}

export async function getOne<T>(store: StoreName, id: string): Promise<T | undefined> {
  return run<T | undefined>(store, 'readonly', (s) => s.get(id))
}

export async function put<T extends { id: string }>(store: StoreName, value: T): Promise<T> {
  await run<IDBValidKey>(store, 'readwrite', (s) => s.put(value))
  return value
}

export async function remove(store: StoreName, id: string): Promise<void> {
  await run<undefined>(store, 'readwrite', (s) => s.delete(id))
}

export async function clear(store: StoreName): Promise<void> {
  await run<undefined>(store, 'readwrite', (s) => s.clear())
}
