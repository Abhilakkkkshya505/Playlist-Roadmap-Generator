import { describe, expect, it } from 'vitest'
import { computeSchedule, MAX_HOURS_PER_DAY, solveHoursPerDayForTarget } from './scheduler'
import type { ProgressMap, Roadmap } from './types'

function makeRoadmap(count: number, durationSeconds = 1800, practiceMinutes = 15): Roadmap {
  const items = Array.from({ length: count }, (_, i) => ({
    id: `item-${i + 1}`,
    videoId: `v${i + 1}`,
    position: i + 1,
    title: `Video ${i + 1}`,
    url: `https://www.youtube.com/watch?v=v${i + 1}`,
    durationSeconds,
    takeaway: 'Takeaway',
    practiceTask: 'Task',
    practiceMinutes,
  }))
  return {
    id: 'rm-1',
    schemaVersion: 1,
    playlistId: 'PL1',
    title: 'Test Course',
    channel: 'Channel',
    sourceUrl: 'https://www.youtube.com/playlist?list=PL1',
    createdAt: '2026-12-30T00:00:00Z',
    phases: [
      {
        id: 'phase-1',
        order: 1,
        name: 'Phase 1',
        summary: 'Summary',
        learningObjectives: ['Obj 1'],
        itemIds: items.map((i) => i.id),
      },
    ],
    items,
  }
}

describe('computeSchedule', () => {
  it('splits a long video across days and rolls over month/year', () => {
    const rm = makeRoadmap(1, 7200, 0) // 120m video
    const res = computeSchedule(rm, {}, { hoursPerDay: 1, playbackSpeed: 1 }, '2026-12-31')
    expect(res.remainingDays).toBe(2)
    expect(res.days[0].dateIso).toBe('2026-12-31')
    expect(res.days[1].dateIso).toBe('2027-01-01')
    expect(res.days[1].entries[0].isSplitPart).toBe(true)
    expect(res.days[1].entries[0].resumeFromMinute).toBe(60)
  })

  it('handles everything skipped and nothing left', () => {
    const rm = makeRoadmap(2)
    const progress: ProgressMap = {
      'item-1': { skipped: true },
      'item-2': { skipped: true },
    }
    const res = computeSchedule(rm, progress, { hoursPerDay: 2, playbackSpeed: 1 }, '2026-12-31')
    expect(res.remainingDays).toBe(0)
    expect(res.completionPercentage).toBe(100)
  })

  it('keeps completion percentage invariant to playback speed', () => {
    const rm = makeRoadmap(2, 3600, 0)
    const progress: ProgressMap = {
      'item-1': { videoCompletedAt: '2026-12-30T10:00:00Z' },
    }
    const r1 = computeSchedule(rm, progress, { hoursPerDay: 2, playbackSpeed: 1 }, '2026-12-31')
    const r2 = computeSchedule(rm, progress, { hoursPerDay: 2, playbackSpeed: 2 }, '2026-12-31')
    expect(r1.completionPercentage).toBe(50)
    expect(r2.completionPercentage).toBe(50)
  })

  it('schedules 300 items in under 50ms', () => {
    const rm = makeRoadmap(300, 1200, 10)
    const t0 = performance.now()
    const res = computeSchedule(rm, {}, { hoursPerDay: 2, playbackSpeed: 1.25 }, '2026-12-31')
    const elapsed = performance.now() - t0
    expect(res.days.length).toBeGreaterThan(0)
    expect(elapsed).toBeLessThan(50)
  })

  it('never renumbers days or moves videos when items are completed', () => {
    const rm = makeRoadmap(14, 3600, 0)
    const before = computeSchedule(rm, {}, { hoursPerDay: 1, playbackSpeed: 1 }, '2027-01-01')
    const progress: ProgressMap = {
      'item-1': { videoCompletedAt: '2027-01-01T10:00:00Z', taskCompletedAt: '2027-01-01T10:05:00Z' },
      'item-2': { videoCompletedAt: '2027-01-01T11:00:00Z', taskCompletedAt: '2027-01-01T11:05:00Z' },
      'item-6': { videoCompletedAt: '2027-01-01T12:00:00Z', taskCompletedAt: '2027-01-01T12:05:00Z' },
    }
    const after = computeSchedule(rm, progress, { hoursPerDay: 1, playbackSpeed: 1 }, '2027-01-01')

    expect(after.days.map((d) => d.dayNumber)).toEqual(before.days.map((d) => d.dayNumber))
    expect(after.days.map((d) => d.entries.map((e) => e.itemId))).toEqual(
      before.days.map((d) => d.entries.map((e) => e.itemId)),
    )
    expect(after.days[0].entries[0].completed).toBe(true)
    expect(after.days[1].entries[0].completed).toBe(true)
    expect(after.days[5].entries[0].completed).toBe(true)
    expect(after.days[2].entries[0].completed).toBe(false)
  })

  it('sums multi-assignment minutes and tracks partial assignmentsCompleted progress', () => {
    const rm = makeRoadmap(1, 1800, 15) // 30m video
    rm.items[0].assignments = [
      {
        id: 'a1',
        title: 'Task 1',
        goal: 'Goal 1',
        scenario: 'Scenario 1',
        difficulty: 'easy',
        estimatedMinutes: 10,
        taskType: 'Predict output',
        steps: ['Step 1'],
        doneWhen: 'Done 1',
        timestamp: '02:00',
        concepts: ['basics'],
        prerequisites: [],
        sources: [],
      },
      {
        id: 'a2',
        title: 'Task 2',
        goal: 'Goal 2',
        scenario: 'Scenario 2',
        difficulty: 'medium',
        estimatedMinutes: 20,
        taskType: 'Build',
        steps: ['Step 1'],
        doneWhen: 'Done 2',
        timestamp: '05:00',
        concepts: ['layout'],
        prerequisites: ['basics'],
        sources: [],
      },
    ]

    const empty = computeSchedule(rm, {}, { hoursPerDay: 2, playbackSpeed: 1 }, '2027-01-01')
    expect(empty.remainingMinutes).toBe(60) // 30m video + 10m + 20m
    expect(empty.days[0].totalMinutes).toBe(60)
    expect(empty.completionPercentage).toBe(0)

    const partial = computeSchedule(
      rm,
      {
        'item-1': {
          videoCompletedAt: '2027-01-01T10:00:00Z',
          assignmentsCompleted: { a1: '2027-01-01T10:10:00Z' },
        },
      },
      { hoursPerDay: 2, playbackSpeed: 1 },
      '2027-01-01',
    )
    // 30m video + 10m a1 completed = 40m / 60m = 67%
    expect(partial.completionPercentage).toBe(67)
    expect(partial.remainingMinutes).toBe(20)
    expect(partial.days[0].entries[0].completed).toBe(false)
  })
})

describe('solveHoursPerDayForTarget', () => {
  it('never exceeds target days for 1, 7, 50, and 365 across speeds', () => {
    const rm = makeRoadmap(60, 3600, 15) // 60h video + 15h practice = 75h at 1x
    const speeds = [1, 1.25, 1.5, 2]
    const targets = [1, 7, 50, 365]

    for (const speed of speeds) {
      for (const target of targets) {
        const res = solveHoursPerDayForTarget(rm, {}, { hoursPerDay: 2, playbackSpeed: speed }, '2027-01-01', target)
        const sched = computeSchedule(rm, {}, { hoursPerDay: res.hoursPerDay, playbackSpeed: speed }, '2027-01-01')

        expect(sched.days[0].dateIso).toBe('2027-01-01') // today is day 1
        expect(sched.completionDateIso).toBe(sched.days[sched.days.length - 1].dateIso)
        if (res.achievable) {
          expect(sched.days.length).toBeLessThanOrEqual(target)
          expect(res.achievedDays).toBe(sched.days.length)
        } else {
          expect(res.hoursPerDay).toBe(MAX_HOURS_PER_DAY)
          expect(res.achievedDays).toBeGreaterThan(target)
          expect(sched.days.length).toBe(res.achievedDays)
        }
      }
    }
  })

  it('fits partly completed courses within target days', () => {
    const rm = makeRoadmap(50, 3600, 15)
    const progress: ProgressMap = {}
    for (let i = 1; i <= 10; i++) {
      progress[`item-${i}`] = {
        videoCompletedAt: '2027-01-01T10:00:00Z',
        taskCompletedAt: '2027-01-01T10:15:00Z',
      }
    }

    const res = solveHoursPerDayForTarget(rm, progress, { hoursPerDay: 2, playbackSpeed: 1 }, '2027-01-01', 50)
    const sched = computeSchedule(rm, progress, { hoursPerDay: res.hoursPerDay, playbackSpeed: 1 }, '2027-01-01')
    expect(res.achievable).toBe(true)
    expect(sched.days.length).toBeLessThanOrEqual(50)
    expect(sched.remainingDays).toBeLessThanOrEqual(50)
  })
})
