export interface RoadmapItem {
  id: string
  videoId: string
  position: number
  title: string
  url: string
  durationSeconds: number
  takeaway: string
  practiceTask: string
  practiceMinutes: number
}

export interface RoadmapPhase {
  id: string
  order: number
  name: string
  summary: string
  learningObjectives: string[]
  itemIds: string[]
}

export interface Roadmap {
  id: string
  schemaVersion: number
  playlistId: string
  title: string
  channel: string
  sourceUrl: string
  createdAt: string
  phases: RoadmapPhase[]
  items: RoadmapItem[]
}

export interface ItemProgress {
  videoCompletedAt?: string // ISO timestamp
  taskCompletedAt?: string  // ISO timestamp
  skipped?: boolean
  watchedSeconds?: number
  practiceMinutesOverride?: number
}

export type ProgressMap = Record<string, ItemProgress>

export interface PlanSettings {
  hoursPerDay: number      // 0.25 to 12
  playbackSpeed: number    // 0.25 to 2
  customOrder?: string[]   // optional item IDs
}

export interface ScheduledEntry {
  itemId: string
  title: string
  videoMinutes: number
  practiceMinutes: number
  isSplitPart: boolean
  resumeFromMinute?: number
  completed: boolean
}

export interface ScheduledDay {
  dayNumber: number
  dateIso: string // YYYY-MM-DD
  totalMinutes: number
  entries: ScheduledEntry[]
}

export interface ScheduleResult {
  days: ScheduledDay[]
  today: ScheduledDay | null
  currentPhaseId: string | null
  remainingMinutes: number
  remainingDays: number
  completionDateIso: string | null
  completionPercentage: number
  streakDays: number
}
