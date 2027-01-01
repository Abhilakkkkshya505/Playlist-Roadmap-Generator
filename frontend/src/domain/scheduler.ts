import type {
  PlanSettings,
  ProgressMap,
  Roadmap,
  RoadmapItem,
  ScheduleResult,
  ScheduledDay,
} from './types'

function addDaysIso(dateIso: string, days: number): string {
  const [y, m, d] = dateIso.split('-').map(Number)
  const dt = new Date(Date.UTC(y, m - 1, d + days))
  return dt.toISOString().slice(0, 10)
}

function localDateOf(isoTimestamp: string): string {
  return isoTimestamp.slice(0, 10)
}

function computeStreak(progress: ProgressMap, todayIso: string): number {
  const activeDates = new Set<string>()
  for (const p of Object.values(progress)) {
    if (p.videoCompletedAt) activeDates.add(localDateOf(p.videoCompletedAt))
    if (p.taskCompletedAt) activeDates.add(localDateOf(p.taskCompletedAt))
  }
  let streak = 0
  let cursor = activeDates.has(todayIso) ? todayIso : addDaysIso(todayIso, -1)
  while (activeDates.has(cursor)) {
    streak++
    cursor = addDaysIso(cursor, -1)
  }
  return streak
}

export const MIN_HOURS_PER_DAY = 0.25
export const MAX_HOURS_PER_DAY = 12

export interface TargetDaysResult {
  hoursPerDay: number
  achievable: boolean
  achievedDays: number
}

/**
 * Finds the smallest hoursPerDay whose actual computeSchedule result
 * fits within targetDays (counting today as day 1).
 */
export function solveHoursPerDayForTarget(
  roadmap: Roadmap,
  progress: ProgressMap,
  settings: PlanSettings,
  todayIso: string,
  targetDays: number,
): TargetDaysResult {
  const target = Math.max(1, Math.min(365, Math.floor(targetDays) || 1))
  const countDays = (h: number) =>
    computeSchedule(roadmap, progress, { ...settings, hoursPerDay: h }, todayIso).days.length

  const maxScheduleDays = countDays(MAX_HOURS_PER_DAY)
  if (maxScheduleDays === 0) {
    return { hoursPerDay: settings.hoursPerDay, achievable: true, achievedDays: 0 }
  }
  if (maxScheduleDays > target) {
    return { hoursPerDay: MAX_HOURS_PER_DAY, achievable: false, achievedDays: maxScheduleDays }
  }

  let lo = MIN_HOURS_PER_DAY
  let hi = MAX_HOURS_PER_DAY
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2
    if (countDays(mid) <= target) {
      hi = mid
    } else {
      lo = mid
    }
  }

  const rounded = Math.min(MAX_HOURS_PER_DAY, Math.ceil(hi * 100) / 100)
  const hoursPerDay = countDays(rounded) <= target ? rounded : hi
  return {
    hoursPerDay,
    achievable: true,
    achievedDays: countDays(hoursPerDay),
  }
}

export function computeSchedule(
  roadmap: Roadmap,
  progress: ProgressMap,
  settings: PlanSettings,
  todayIso: string,
): ScheduleResult {
  const speed = Math.min(2, Math.max(0.25, settings.playbackSpeed || 1))
  const hoursPerDay = Math.min(12, Math.max(0.25, settings.hoursPerDay || 1))
  const dailyBudget = hoursPerDay * 60

  const itemById = new Map<string, RoadmapItem>(roadmap.items.map((it) => [it.id, it]))
  const orderedItems: RoadmapItem[] = settings.customOrder?.length
    ? settings.customOrder.map((id) => itemById.get(id)).filter((x): x is RoadmapItem => Boolean(x))
    : roadmap.items

  let total1xMinutes = 0
  let completed1xMinutes = 0
  let remainingMinutesTotal = 0

  interface PlanWork {
    item: RoadmapItem
    videoMinutes: number
    practiceMinutes: number
    completed: boolean
  }
  const allWork: PlanWork[] = []

  for (const item of orderedItems) {
    const p = progress[item.id] ?? {}
    if (p.skipped) continue

    const video1x = item.durationSeconds / 60
    const assignments = item.assignments ?? []
    const totalAssignmentsMins = assignments.length > 0
      ? assignments.reduce((acc, a) => acc + a.estimatedMinutes, 0)
      : item.practiceMinutes
    const practice = p.practiceMinutesOverride ?? totalAssignmentsMins
    total1xMinutes += video1x + practice

    const videoDone = Boolean(p.videoCompletedAt)
    let taskDone = Boolean(p.taskCompletedAt)
    let completedPracticeMins = taskDone ? practice : 0
    if (assignments.length > 0 && p.assignmentsCompleted) {
      const doneAssignments = assignments.filter((a) => Boolean(p.assignmentsCompleted?.[a.id]))
      taskDone = doneAssignments.length === assignments.length
      if (!taskDone && doneAssignments.length > 0) {
        completedPracticeMins = doneAssignments.reduce((acc, a) => acc + a.estimatedMinutes, 0)
      }
    }

    if (videoDone) {
      completed1xMinutes += video1x
    } else if (p.watchedSeconds && p.watchedSeconds > 0) {
      completed1xMinutes += Math.min(video1x, p.watchedSeconds / 60)
    }

    completed1xMinutes += completedPracticeMins

    const remVideoSecs = videoDone ? 0 : Math.max(0, item.durationSeconds - (p.watchedSeconds ?? 0))
    remainingMinutesTotal += remVideoSecs / 60 / speed + Math.max(0, practice - completedPracticeMins)

    allWork.push({
      item,
      videoMinutes: item.durationSeconds / 60 / speed,
      practiceMinutes: practice,
      completed: videoDone && taskDone,
    })
  }

  const days: ScheduledDay[] = []
  let dayIdx = 0
  let currentDayBudget = dailyBudget
  let currentDay: ScheduledDay = {
    dayNumber: 1,
    dateIso: todayIso,
    totalMinutes: 0,
    entries: [],
  }

  const pushDay = () => {
    if (currentDay.entries.length > 0) {
      days.push(currentDay)
    }
    dayIdx++
    currentDayBudget = dailyBudget
    currentDay = {
      dayNumber: dayIdx + 1,
      dateIso: addDaysIso(todayIso, dayIdx),
      totalMinutes: 0,
      entries: [],
    }
  }

  for (const work of allWork) {
    let remVid = work.videoMinutes
    let remPrac = work.practiceMinutes
    let watchedOffsetMin = 0

    while (remVid > 0.01 || remPrac > 0.01) {
      if (currentDayBudget <= 0.01) {
        pushDay()
      }

      const takeVid = Math.min(remVid, currentDayBudget)
      currentDayBudget -= takeVid
      remVid -= takeVid

      const takePrac = remVid <= 0.01 ? Math.min(remPrac, currentDayBudget) : 0
      currentDayBudget -= takePrac
      remPrac -= takePrac

      const entryTotal = takeVid + takePrac
      if (entryTotal > 0.01) {
        currentDay.entries.push({
          itemId: work.item.id,
          title: work.item.title,
          videoMinutes: Math.round(takeVid),
          practiceMinutes: Math.round(takePrac),
          isSplitPart: watchedOffsetMin > 0 || remVid > 0.01,
          resumeFromMinute: watchedOffsetMin > 0 ? Math.round(watchedOffsetMin) : undefined,
          completed: work.completed,
        })
        currentDay.totalMinutes += Math.round(entryTotal)
      }
      watchedOffsetMin += takeVid

      if (remVid > 0.01 || remPrac > 0.01) {
        pushDay()
      }
    }
  }

  if (currentDay.entries.length > 0) {
    days.push(currentDay)
  }

  const remainingMinutes = Math.round(remainingMinutesTotal)
  const completionPercentage =
    total1xMinutes > 0 ? Math.round((completed1xMinutes / total1xMinutes) * 100) : 100

  const firstPending = allWork.find((w) => !w.completed)
  const currentPhase = firstPending
    ? roadmap.phases.find((ph) => ph.itemIds.includes(firstPending.item.id)) ?? null
    : null

  const remainingDaysCount = days.filter((d) => d.entries.some((e) => !e.completed)).length

  return {
    days,
    today: days[0]?.dateIso === todayIso ? days[0] : null,
    currentPhaseId: currentPhase?.id ?? null,
    remainingMinutes,
    remainingDays: remainingDaysCount,
    completionDateIso: days.length > 0 ? days[days.length - 1].dateIso : todayIso,
    completionPercentage,
    streakDays: computeStreak(progress, todayIso),
  }
}
