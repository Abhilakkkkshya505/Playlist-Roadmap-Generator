import type { PlanSettings, ProgressMap, Roadmap } from '../domain/types'

export const STORAGE_SCHEMA_VERSION = 1
const DB_NAME = 'playlist-roadmap-db'
const STORE_NAME = 'roadmaps'
const FALLBACK_KEY = 'playlist-roadmap-fallback-v1'

export interface StoredRoadmap {
  schemaVersion: number
  roadmap: Roadmap
  progress: ProgressMap
  settings: PlanSettings
  updatedAt: string
}

export interface BackupPayload {
  schemaVersion: number
  exportedAt: string
  roadmaps: StoredRoadmap[]
}

export function validateBackup(raw: unknown): BackupPayload {
  if (!raw || typeof raw !== 'object') throw new Error('Invalid backup format.')
  const obj = raw as Record<string, unknown>
  if (typeof obj.schemaVersion !== 'number' || !Array.isArray(obj.roadmaps)) {
    throw new Error('Backup is missing schemaVersion or roadmaps.')
  }
  for (const entry of obj.roadmaps) {
    if (!entry || typeof entry !== 'object') throw new Error('Invalid roadmap entry.')
    const rec = entry as Record<string, unknown>
    if (!rec.roadmap || typeof (rec.roadmap as Record<string, unknown>).id !== 'string') {
      throw new Error('Roadmap entry is missing id.')
    }
  }
  return obj as unknown as BackupPayload
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'))
      return
    }
    const req = indexedDB.open(DB_NAME, STORAGE_SCHEMA_VERSION)
    req.onupgradeneeded = () => {
      const db = req.result
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'roadmap.id' })
      }
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error ?? new Error('Failed to open IndexedDB'))
  })
}

export const repository = {
  async list(): Promise<StoredRoadmap[]> {
    try {
      const db = await openDb()
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readonly')
        const req = tx.objectStore(STORE_NAME).getAll()
        req.onsuccess = () => resolve((req.result as StoredRoadmap[]) ?? [])
        req.onerror = () => reject(req.error)
      })
    } catch {
      const raw = localStorage.getItem(FALLBACK_KEY)
      return raw ? (JSON.parse(raw) as StoredRoadmap[]) : []
    }
  },

  async save(record: StoredRoadmap): Promise<void> {
    try {
      const db = await openDb()
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite')
        tx.objectStore(STORE_NAME).put(record)
        tx.oncomplete = () => resolve()
        tx.onerror = () => reject(tx.error)
      })
    } catch {
      const all = await this.list()
      const next = all.filter((r) => r.roadmap.id !== record.roadmap.id)
      next.push(record)
      localStorage.setItem(FALLBACK_KEY, JSON.stringify(next))
    }
  },

  async remove(id: string): Promise<void> {
    try {
      const db = await openDb()
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite')
        tx.objectStore(STORE_NAME).delete(id)
        tx.oncomplete = () => resolve()
        tx.onerror = () => reject(tx.error)
      })
    } catch {
      const all = await this.list()
      localStorage.setItem(
        FALLBACK_KEY,
        JSON.stringify(all.filter((r) => r.roadmap.id !== id)),
      )
    }
  },
}
