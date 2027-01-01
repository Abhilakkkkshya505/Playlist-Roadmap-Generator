import { describe, expect, it } from 'vitest'
import { DEFAULT_PREFERENCES, migratePreferences } from './preferences'

describe('preferences migration', () => {
  it('migrates legacy theme string when v2 prefs are absent', () => {
    const prefs = migratePreferences(null, 'dark')
    expect(prefs.schemaVersion).toBe(2)
    expect(prefs.theme).toBe('dark')
    expect(prefs.accent).toBe(DEFAULT_PREFERENCES.accent)
    expect(prefs.includePractice).toBe(true)
    expect(prefs.restDays).toEqual([])
  })

  it('clamps invalid numeric values and deduplicates restDays', () => {
    const prefs = migratePreferences({
      defaultHoursPerDay: 99,
      defaultPlaybackSpeed: 0.1,
      restDays: [0, 6, 6, 9, -1],
      accent: 'invalid',
      pomodoroStudyMinutes: 500,
    })
    expect(prefs.defaultHoursPerDay).toBe(12)
    expect(prefs.defaultPlaybackSpeed).toBe(0.25)
    expect(prefs.restDays).toEqual([0, 6])
    expect(prefs.accent).toBe('blue')
    expect(prefs.pomodoroStudyMinutes).toBe(120)
  })
})
