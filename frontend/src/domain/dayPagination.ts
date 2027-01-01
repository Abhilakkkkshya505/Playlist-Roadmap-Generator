import type { ScheduledDay } from './types'

export const DAYS_PER_PAGE = 6

export interface DayPaginationState {
  page: number
  activeDayNumber: number
}

export function getPageCount(totalDays: number, pageSize = DAYS_PER_PAGE): number {
  return Math.max(1, Math.ceil(totalDays / pageSize))
}

export function clampPage(page: number, totalDays: number, pageSize = DAYS_PER_PAGE): number {
  return Math.max(0, Math.min(getPageCount(totalDays, pageSize) - 1, page))
}

export function getPageForDay(
  days: ScheduledDay[],
  dayNumber: number,
  pageSize = DAYS_PER_PAGE,
): number {
  const idx = days.findIndex((d) => d.dayNumber === dayNumber)
  return idx < 0 ? 0 : Math.floor(idx / pageSize)
}

export function getCurrentDayNumber(days: ScheduledDay[]): number {
  if (days.length === 0) return 1
  const firstPending = days.find((d) => d.entries.some((e) => !e.completed))
  return firstPending ? firstPending.dayNumber : days[days.length - 1].dayNumber
}

export function getVisiblePageDays(
  days: ScheduledDay[],
  page: number,
  pageSize = DAYS_PER_PAGE,
): { page: number; pageCount: number; days: ScheduledDay[]; label: string } {
  const pageCount = getPageCount(days.length, pageSize)
  const clamped = clampPage(page, days.length, pageSize)
  const start = clamped * pageSize
  const slice = days.slice(start, start + pageSize)
  let label = 'No days'
  if (slice.length > 0) {
    const first = slice[0].dayNumber
    const last = slice[slice.length - 1].dayNumber
    label = first === last ? `Day ${first} of ${days.length}` : `Days ${first}-${last} of ${days.length}`
  }
  return { page: clamped, pageCount, days: slice, label }
}

export function isPageCompleted(days: ScheduledDay[]): boolean {
  return days.length > 0 && days.every((d) => d.entries.length > 0 && d.entries.every((e) => e.completed))
}

export function getInitialPagination(
  days: ScheduledDay[],
  pageSize = DAYS_PER_PAGE,
): DayPaginationState {
  const activeDayNumber = getCurrentDayNumber(days)
  return {
    page: getPageForDay(days, activeDayNumber, pageSize),
    activeDayNumber,
  }
}

export function stepActiveDay(
  days: ScheduledDay[],
  activeDayNumber: number,
  delta: number,
  pageSize = DAYS_PER_PAGE,
): DayPaginationState {
  if (days.length === 0) return { page: 0, activeDayNumber: 1 }
  const currentIdx = days.findIndex((d) => d.dayNumber === activeDayNumber)
  const baseIdx = currentIdx < 0 ? 0 : currentIdx
  const nextIdx = Math.max(0, Math.min(days.length - 1, baseIdx + delta))
  const nextDay = days[nextIdx].dayNumber
  return {
    page: getPageForDay(days, nextDay, pageSize),
    activeDayNumber: nextDay,
  }
}

export function getPaginationAfterProgressChange(
  days: ScheduledDay[],
  state: DayPaginationState,
  change: 'tick' | 'untick',
  pageSize = DAYS_PER_PAGE,
): DayPaginationState {
  if (days.length === 0) return { page: 0, activeDayNumber: 1 }
  const current = clampPage(state.page, days.length, pageSize)
  const pageCount = getPageCount(days.length, pageSize)
  if (change === 'untick') {
    return {
      page: current,
      activeDayNumber: getCurrentDayNumber(days),
    }
  }
  const visible = getVisiblePageDays(days, current, pageSize).days
  if (isPageCompleted(visible) && current < pageCount - 1) {
    const nextPage = current + 1
    const nextSlice = getVisiblePageDays(days, nextPage, pageSize).days
    const nextPending = nextSlice.find((d) => d.entries.some((e) => !e.completed))
    return {
      page: nextPage,
      activeDayNumber: nextPending ? nextPending.dayNumber : nextSlice[0].dayNumber,
    }
  }
  return {
    page: current,
    activeDayNumber: getCurrentDayNumber(days),
  }
}
