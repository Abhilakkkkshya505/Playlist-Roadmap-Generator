import { create } from 'zustand'
import type { PlanSettings, Roadmap } from '../domain/types'
import {
  STORAGE_SCHEMA_VERSION,
  repository,
  validateBackup,
  type StoredRoadmap,
} from '../storage/repository'
import {
  applyPreferencesToDom,
  loadPreferences,
  savePreferences,
  type AppPreferences,
  type ThemeMode,
} from '../storage/preferences'

export type { ThemeMode }

interface AppState {
  roadmaps: StoredRoadmap[]
  loaded: boolean
  theme: ThemeMode
  preferences: AppPreferences
  loadAll: () => Promise<void>
  addRoadmap: (roadmap: Roadmap) => Promise<void>
  toggleVideo: (roadmapId: string, itemId: string) => Promise<void>
  toggleTask: (roadmapId: string, itemId: string) => Promise<void>
  toggleSkip: (roadmapId: string, itemId: string) => Promise<void>
  setPracticeMinutes: (roadmapId: string, itemId: string, minutes: number) => Promise<void>
  updateSettings: (roadmapId: string, patch: Partial<PlanSettings>) => Promise<void>
  resetRoadmapProgress: (roadmapId: string) => Promise<void>
  deleteRoadmap: (roadmapId: string) => Promise<void>
  importBackup: (raw: unknown) => Promise<number>
  setTheme: (theme: ThemeMode) => void
  updatePreferences: (patch: Partial<AppPreferences>) => void
}

const initialPrefs = loadPreferences()
applyPreferencesToDom(initialPrefs)

export const useAppStore = create<AppState>((set, get) => ({
  roadmaps: [],
  loaded: false,
  theme: initialPrefs.theme,
  preferences: initialPrefs,

  loadAll: async () => {
    const list = await repository.list()
    list.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    set({ roadmaps: list, loaded: true })
  },

  addRoadmap: async (roadmap) => {
    const rec: StoredRoadmap = {
      schemaVersion: STORAGE_SCHEMA_VERSION,
      roadmap,
      progress: {},
      settings: { hoursPerDay: 2, playbackSpeed: 1 },
      updatedAt: new Date().toISOString(),
    }
    await repository.save(rec)
    set((s) => ({ roadmaps: [rec, ...s.roadmaps] }))
  },

  toggleVideo: async (roadmapId, itemId) => {
    const rec = get().roadmaps.find((r) => r.roadmap.id === roadmapId)
    if (!rec) return
    const cur = rec.progress[itemId] ?? {}
    const nextRec: StoredRoadmap = {
      ...rec,
      updatedAt: new Date().toISOString(),
      progress: {
        ...rec.progress,
        [itemId]: {
          ...cur,
          videoCompletedAt: cur.videoCompletedAt ? undefined : new Date().toISOString(),
        },
      },
    }
    await repository.save(nextRec)
    set((s) => ({
      roadmaps: s.roadmaps.map((r) => (r.roadmap.id === roadmapId ? nextRec : r)),
    }))
  },

  toggleTask: async (roadmapId, itemId) => {
    const rec = get().roadmaps.find((r) => r.roadmap.id === roadmapId)
    if (!rec) return
    const cur = rec.progress[itemId] ?? {}
    const nextRec: StoredRoadmap = {
      ...rec,
      updatedAt: new Date().toISOString(),
      progress: {
        ...rec.progress,
        [itemId]: {
          ...cur,
          taskCompletedAt: cur.taskCompletedAt ? undefined : new Date().toISOString(),
        },
      },
    }
    await repository.save(nextRec)
    set((s) => ({
      roadmaps: s.roadmaps.map((r) => (r.roadmap.id === roadmapId ? nextRec : r)),
    }))
  },

  toggleSkip: async (roadmapId, itemId) => {
    const rec = get().roadmaps.find((r) => r.roadmap.id === roadmapId)
    if (!rec) return
    const cur = rec.progress[itemId] ?? {}
    const nextRec: StoredRoadmap = {
      ...rec,
      updatedAt: new Date().toISOString(),
      progress: {
        ...rec.progress,
        [itemId]: { ...cur, skipped: !cur.skipped },
      },
    }
    await repository.save(nextRec)
    set((s) => ({
      roadmaps: s.roadmaps.map((r) => (r.roadmap.id === roadmapId ? nextRec : r)),
    }))
  },

  setPracticeMinutes: async (roadmapId, itemId, minutes) => {
    const rec = get().roadmaps.find((r) => r.roadmap.id === roadmapId)
    if (!rec) return
    const cur = rec.progress[itemId] ?? {}
    const nextRec: StoredRoadmap = {
      ...rec,
      updatedAt: new Date().toISOString(),
      progress: {
        ...rec.progress,
        [itemId]: { ...cur, practiceMinutesOverride: Math.max(0, Math.min(180, minutes)) },
      },
    }
    await repository.save(nextRec)
    set((s) => ({
      roadmaps: s.roadmaps.map((r) => (r.roadmap.id === roadmapId ? nextRec : r)),
    }))
  },

  updateSettings: async (roadmapId, patch) => {
    const rec = get().roadmaps.find((r) => r.roadmap.id === roadmapId)
    if (!rec) return
    const nextRec: StoredRoadmap = {
      ...rec,
      updatedAt: new Date().toISOString(),
      settings: { ...rec.settings, ...patch },
    }
    await repository.save(nextRec)
    set((s) => ({
      roadmaps: s.roadmaps.map((r) => (r.roadmap.id === roadmapId ? nextRec : r)),
    }))
  },

  resetRoadmapProgress: async (roadmapId) => {
    const rec = get().roadmaps.find((r) => r.roadmap.id === roadmapId)
    if (!rec) return
    const nextRec: StoredRoadmap = {
      ...rec,
      progress: {},
      updatedAt: new Date().toISOString(),
    }
    await repository.save(nextRec)
    set((s) => ({
      roadmaps: s.roadmaps.map((r) => (r.roadmap.id === roadmapId ? nextRec : r)),
    }))
  },

  deleteRoadmap: async (roadmapId) => {
    await repository.remove(roadmapId)
    set((s) => ({
      roadmaps: s.roadmaps.filter((r) => r.roadmap.id !== roadmapId),
    }))
  },

  importBackup: async (raw) => {
    const payload = validateBackup(raw)
    for (const rec of payload.roadmaps) {
      await repository.save(rec)
    }
    await get().loadAll()
    return payload.roadmaps.length
  },

  setTheme: (theme) => {
    get().updatePreferences({ theme })
  },

  updatePreferences: (patch) => {
    const next: AppPreferences = { ...get().preferences, ...patch, schemaVersion: 2 }
    savePreferences(next)
    applyPreferencesToDom(next)
    set({ preferences: next, theme: next.theme })
  },
}))
