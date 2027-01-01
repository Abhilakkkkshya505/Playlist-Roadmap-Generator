export interface AssignmentSource {
  label: string
  url: string
}

export interface Assignment {
  id: string
  title: string
  goal: string
  scenario: string
  difficulty: 'easy' | 'medium' | 'hard'
  estimatedMinutes: number
  taskType: string
  steps: string[]
  doneWhen: string
  hint?: string | null
  timestamp: string
  concepts: string[]
  prerequisites: string[]
  sources: AssignmentSource[]
}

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
  transcriptSource?: 'manual' | 'auto' | 'none'
  assignments?: Assignment[]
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

export type AssignmentFeedback = 'too_easy' | 'too_hard' | 'helpful' | 'not_relevant'

export interface ItemProgress {
  videoCompletedAt?: string // ISO timestamp
  taskCompletedAt?: string  // ISO timestamp
  skipped?: boolean
  watchedSeconds?: number
  practiceMinutesOverride?: number
  assignmentsCompleted?: Record<string, string>
  assignmentFeedback?: Record<string, AssignmentFeedback>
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
