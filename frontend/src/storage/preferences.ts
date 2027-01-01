export type ThemeMode = 'system' | 'light' | 'dark'
export type AccentColor = 'blue' | 'violet' | 'emerald' | 'amber' | 'rose'
export type BackgroundStyle = 'lines' | 'dots' | 'gradient' | 'plain'
export type FontSize = 'sm' | 'md' | 'lg'
export type Density = 'comfortable' | 'compact'
export type TaskDifficulty = 'easy' | 'medium' | 'hard'

export interface AppPreferences {
  schemaVersion: 2
  theme: ThemeMode
  accent: AccentColor
  backgroundStyle: BackgroundStyle
  fontSize: FontSize
  density: Density
  reduceMotion: boolean
  defaultHoursPerDay: number
  defaultPlaybackSpeed: number
  defaultTargetDays: number | null
  restDays: number[] // 0=Sun..6=Sat
  weekStartsOn: 0 | 1 // 0=Sun, 1=Mon
  includePractice: boolean
  dailyGoalMinutes: number
  showTakeaways: boolean
  showHints: boolean
  preferredDifficulty: TaskDifficulty
  autoAdvanceDay: boolean
  pomodoroStudyMinutes: number
  pomodoroBreakMinutes: number
  pomodoroSound: boolean
  shortcutsEnabled: boolean
  lastBackupAt: string | null
}

export const PREFS_STORAGE_KEY = 'playlist-roadmap-prefs-v2'
export const LEGACY_THEME_KEY = 'playlist-roadmap-theme'

export const DEFAULT_PREFERENCES: AppPreferences = {
  schemaVersion: 2,
  theme: 'system',
  accent: 'blue',
  backgroundStyle: 'lines',
  fontSize: 'md',
  density: 'comfortable',
  reduceMotion: false,
  defaultHoursPerDay: 2,
  defaultPlaybackSpeed: 1,
  defaultTargetDays: null,
  restDays: [],
  weekStartsOn: 1,
  includePractice: true,
  dailyGoalMinutes: 60,
  showTakeaways: true,
  showHints: true,
  preferredDifficulty: 'medium',
  autoAdvanceDay: false,
  pomodoroStudyMinutes: 25,
  pomodoroBreakMinutes: 5,
  pomodoroSound: true,
  shortcutsEnabled: true,
  lastBackupAt: null,
}

export function migratePreferences(raw: unknown, legacyTheme?: string | null): AppPreferences {
  const base: AppPreferences = { ...DEFAULT_PREFERENCES }
  if (legacyTheme === 'light' || legacyTheme === 'dark' || legacyTheme === 'system') {
    base.theme = legacyTheme
  }
  if (!raw || typeof raw !== 'object') {
    return base
  }
  const obj = raw as Record<string, unknown>
  const theme = obj.theme
  if (theme === 'system' || theme === 'light' || theme === 'dark') base.theme = theme
  const accent = obj.accent
  if (accent === 'blue' || accent === 'violet' || accent === 'emerald' || accent === 'amber' || accent === 'rose') {
    base.accent = accent
  }
  const bg = obj.backgroundStyle
  if (bg === 'lines' || bg === 'dots' || bg === 'gradient' || bg === 'plain') {
    base.backgroundStyle = bg
  }
  const fs = obj.fontSize
  if (fs === 'sm' || fs === 'md' || fs === 'lg') base.fontSize = fs
  const density = obj.density
  if (density === 'comfortable' || density === 'compact') base.density = density
  if (typeof obj.reduceMotion === 'boolean') base.reduceMotion = obj.reduceMotion
  if (typeof obj.defaultHoursPerDay === 'number' && Number.isFinite(obj.defaultHoursPerDay)) {
    base.defaultHoursPerDay = Math.min(12, Math.max(0.25, obj.defaultHoursPerDay))
  }
  if (typeof obj.defaultPlaybackSpeed === 'number' && Number.isFinite(obj.defaultPlaybackSpeed)) {
    base.defaultPlaybackSpeed = Math.min(2, Math.max(0.25, obj.defaultPlaybackSpeed))
  }
  if (obj.defaultTargetDays === null || (typeof obj.defaultTargetDays === 'number' && Number.isFinite(obj.defaultTargetDays))) {
    base.defaultTargetDays = obj.defaultTargetDays === null ? null : Math.min(365, Math.max(1, Math.floor(obj.defaultTargetDays)))
  }
  if (Array.isArray(obj.restDays)) {
    base.restDays = Array.from(new Set(obj.restDays.filter((d): d is number => typeof d === 'number' && d >= 0 && d <= 6 && Number.isInteger(d))))
  }
  if (obj.weekStartsOn === 0 || obj.weekStartsOn === 1) base.weekStartsOn = obj.weekStartsOn
  if (typeof obj.includePractice === 'boolean') base.includePractice = obj.includePractice
  if (typeof obj.dailyGoalMinutes === 'number' && Number.isFinite(obj.dailyGoalMinutes)) {
    base.dailyGoalMinutes = Math.min(720, Math.max(10, Math.round(obj.dailyGoalMinutes)))
  }
  if (typeof obj.showTakeaways === 'boolean') base.showTakeaways = obj.showTakeaways
  if (typeof obj.showHints === 'boolean') base.showHints = obj.showHints
  const diff = obj.preferredDifficulty
  if (diff === 'easy' || diff === 'medium' || diff === 'hard') base.preferredDifficulty = diff
  if (typeof obj.autoAdvanceDay === 'boolean') base.autoAdvanceDay = obj.autoAdvanceDay
  if (typeof obj.pomodoroStudyMinutes === 'number' && Number.isFinite(obj.pomodoroStudyMinutes)) {
    base.pomodoroStudyMinutes = Math.min(120, Math.max(1, Math.round(obj.pomodoroStudyMinutes)))
  }
  if (typeof obj.pomodoroBreakMinutes === 'number' && Number.isFinite(obj.pomodoroBreakMinutes)) {
    base.pomodoroBreakMinutes = Math.min(60, Math.max(1, Math.round(obj.pomodoroBreakMinutes)))
  }
  if (typeof obj.pomodoroSound === 'boolean') base.pomodoroSound = obj.pomodoroSound
  if (typeof obj.shortcutsEnabled === 'boolean') base.shortcutsEnabled = obj.shortcutsEnabled
  if (obj.lastBackupAt === null || typeof obj.lastBackupAt === 'string') {
    base.lastBackupAt = obj.lastBackupAt
  }
  base.schemaVersion = 2
  return base
}

export function loadPreferences(): AppPreferences {
  if (typeof localStorage === 'undefined') return { ...DEFAULT_PREFERENCES }
  try {
    const rawStr = localStorage.getItem(PREFS_STORAGE_KEY)
    const legacyTheme = localStorage.getItem(LEGACY_THEME_KEY)
    const parsed = rawStr ? JSON.parse(rawStr) : null
    const migrated = migratePreferences(parsed, legacyTheme)
    if (!rawStr) {
      localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(migrated))
    }
    return migrated
  } catch {
    return { ...DEFAULT_PREFERENCES }
  }
}

export function savePreferences(prefs: AppPreferences): void {
  if (typeof localStorage === 'undefined') return
  localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs))
  localStorage.setItem(LEGACY_THEME_KEY, prefs.theme)
}

export function applyPreferencesToDom(prefs: AppPreferences): void {
  if (typeof document === 'undefined') return
  const root = document.documentElement
  if (prefs.theme === 'system') {
    root.removeAttribute('data-mode')
  } else {
    root.setAttribute('data-mode', prefs.theme)
  }
  root.setAttribute('data-accent', prefs.accent)
  root.setAttribute('data-bg', prefs.backgroundStyle)
  root.setAttribute('data-font-size', prefs.fontSize)
  root.setAttribute('data-density', prefs.density)
  root.setAttribute('data-reduce-motion', prefs.reduceMotion ? 'true' : 'false')
}
