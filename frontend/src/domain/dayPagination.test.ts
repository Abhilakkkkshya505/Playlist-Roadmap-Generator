import { describe, expect, it } from 'vitest'
import {
  getCurrentDayNumber,
  getInitialPagination,
  getPageCount,
  getPaginationAfterProgressChange,
  getVisiblePageDays,
  stepActiveDay,
} from './dayPagination'
import { computeSchedule } from './scheduler'
import type { ProgressMap, Roadmap, ScheduledDay } from './types'

function makeDays(total: number, completedDays: number[] = []): ScheduledDay[] {
  const done = new Set(completedDays)
  return Array.from({ length: total }, (_, i) => {
    const dayNumber = i + 1
    return {
      dayNumber,
      dateIso: `2027-01-${String(dayNumber).padStart(2, '0')}`,
      totalMinutes: 60,
      entries: [
        {
          itemId: `item-${dayNumber}`,
          title: `Video ${dayNumber}`,
          videoMinutes: 60,
          practiceMinutes: 0,
          isSplitPart: false,
          completed: done.has(dayNumber),
        },
      ],
    }
  })
}

function make14DayRoadmap(): Roadmap {
  const items = Array.from({ length: 14 }, (_, i) => ({
    id: `item-${i + 1}`,
    videoId: `v${i + 1}`,
    position: i + 1,
    title: `Video ${i + 1}`,
    url: `https://www.youtube.com/watch?v=v${i + 1}`,
    durationSeconds: 3600,
    takeaway: 'Takeaway',
    practiceTask: 'Task',
    practiceMinutes: 0,
  }))
  return {
    id: 'rm-14',
    schemaVersion: 1,
    playlistId: 'PL14',
    title: '14 Day Course',
    channel: 'Channel',
    sourceUrl: 'https://www.youtube.com/playlist?list=PL14',
    createdAt: '2026-12-31T00:00:00Z',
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

describe('dayPagination', () => {
  it('moves page from 1-6 to 7-12 and back across Day 6 and Day 7', () => {
    const days = makeDays(14)

    const forward = stepActiveDay(days, 6, 1)
    expect(forward).toEqual({ activeDayNumber: 7, page: 1 })
    expect(getVisiblePageDays(days, forward.page).label).toBe('Days 7-12 of 14')

    const back = stepActiveDay(days, 7, -1)
    expect(back).toEqual({ activeDayNumber: 6, page: 0 })
    expect(getVisiblePageDays(days, back.page).label).toBe('Days 1-6 of 14')
  })

  it('auto-advances from page 1 (1-6) to page 2 (7-12) when finishing Day 6', () => {
    const days = makeDays(14, [1, 2, 3, 4, 5, 6])
    const next = getPaginationAfterProgressChange(days, { page: 0, activeDayNumber: 6 }, 'tick')
    expect(next).toEqual({ page: 1, activeDayNumber: 7 })
  })

  it('handles a last page with only 2 days', () => {
    const days = makeDays(14)
    expect(getPageCount(days.length)).toBe(3)

    const lastPage = getVisiblePageDays(days, 2)
    expect(lastPage.page).toBe(2)
    expect(lastPage.pageCount).toBe(3)
    expect(lastPage.days.map((d) => d.dayNumber)).toEqual([13, 14])
    expect(lastPage.label).toBe('Days 13-14 of 14')

    // Clamps beyond last page
    expect(getVisiblePageDays(days, 5).page).toBe(2)
  })

  it('does not auto-advance when unticking an item and moves current day back', () => {
    const days = makeDays(14, [1, 2, 4, 5, 6])
    const afterUntick = getPaginationAfterProgressChange(days, { page: 0, activeDayNumber: 6 }, 'untick')
    expect(afterUntick).toEqual({ page: 0, activeDayNumber: 3 })

    // Unticking on a previous page does not pull a user off page 2
    const browsingPage2 = getPaginationAfterProgressChange(days, { page: 1, activeDayNumber: 7 }, 'untick')
    expect(browsingPage2).toEqual({ page: 1, activeDayNumber: 3 })
  })

  it('stays on the last page when all days are completed', () => {
    const allDone = Array.from({ length: 14 }, (_, i) => i + 1)
    const days = makeDays(14, allDone)

    expect(getCurrentDayNumber(days)).toBe(14)
    expect(getInitialPagination(days)).toEqual({ page: 2, activeDayNumber: 14 })
    expect(
      getPaginationAfterProgressChange(days, { page: 2, activeDayNumber: 14 }, 'tick'),
    ).toEqual({ page: 2, activeDayNumber: 14 })
  })

  it('opens the right page on reload from persisted progress', () => {
    const rm = make14DayRoadmap()
    const progress: ProgressMap = {}
    for (let i = 1; i <= 8; i++) {
      progress[`item-${i}`] = {
        videoCompletedAt: '2027-01-01T10:00:00Z',
        taskCompletedAt: '2027-01-01T10:05:00Z',
      }
    }

    const schedule = computeSchedule(rm, progress, { hoursPerDay: 1, playbackSpeed: 1 }, '2027-01-01')
    expect(schedule.days).toHaveLength(14)
    const initial = getInitialPagination(schedule.days)
    expect(initial).toEqual({ page: 1, activeDayNumber: 9 })
    expect(getVisiblePageDays(schedule.days, initial.page).label).toBe('Days 7-12 of 14')
  })

  it('keeps manual browsing on a completed page until another item is ticked', () => {
    const days = makeDays(14, [1, 2, 3, 4, 5, 6, 7])
    // Manual browse to page 0 does not call getPaginationAfterProgressChange,
    // so page stays 0 until a subsequent tick triggers auto-advance.
    const manualState = { page: 0, activeDayNumber: 8 }
    const afterNextTick = getPaginationAfterProgressChange(days, manualState, 'tick')
    expect(afterNextTick).toEqual({ page: 1, activeDayNumber: 8 })
  })
})
