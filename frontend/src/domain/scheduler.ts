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
  let completedTodayMinutes = 0

  interface PendingWork {
    item: RoadmapItem
    videoMinutes: number
    practiceMinutes: number
  }
  const pending: PendingWork[] = []

  for (const item of orderedItems) {
    const p = progress[item.id] ?? {}
    if (p.skipped) continue

    const video1x = item.durationSeconds / 60
    const practice = p.practiceMinutesOverride ?? item.practiceMinutes
    total1xMinutes += video1x + practice

    const videoDone = Boolean(p.videoCompletedAt)
    const taskDone = Boolean(p.taskCompletedAt)

    if (videoDone) {
      completed1xMinutes += video1x
      if (p.videoCompletedAt && localDateOf(p.videoCompletedAt) === todayIso) {
        completedTodayMinutes += video1x / speed
      }
    } else if (p.watchedSeconds && p.watchedSeconds > 0) {
      completed1xMinutes += Math.min(video1x, p.watchedSeconds / 60)
    }

    if (taskDone) {
      completed1xMinutes += practice
      if (p.taskCompletedAt && localDateOf(p.taskCompletedAt) === todayIso) {
        completedTodayMinutes += practice
      }
    }

    const remVideoSecs = videoDone ? 0 : Math.max(0, item.durationSeconds - (p.watchedSeconds ?? 0))
    const remVideoMins = remVideoSecs / 60 / speed
    const remPracticeMins = taskDone ? 0 : practice

    if (remVideoMins > 0 || remPracticeMins > 0) {
      pending.push({
        item,
        videoMinutes: remVideoMins,
        practiceMinutes: remPracticeMins,
      })
    }
  }

  const days: ScheduledDay[] = []
  let dayIdx = 0
  let currentDayBudget = Math.max(0, dailyBudget - completedTodayMinutes)
  let currentDay: ScheduledDay = {
    dayNumber: 1,
    dateIso: todayIso,
    totalMinutes: 0,
    entries: [],
  }

  const pushDay = () => {
    if (currentDay.entries.length > 0 || (dayIdx === 0 && completedTodayMinutes > 0)) {
      if (dayIdx === 0 && currentDay.entries.length === 0) {
        currentDay.totalMinutes = Math.round(completedTodayMinutes)
      }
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

  for (const work of pending) {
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

  const remainingMinutes = Math.round(
    pending.reduce((acc, w) => acc + w.videoMinutes + w.practiceMinutes, 0),
  )
  const completionPercentage =
    total1xMinutes > 0 ? Math.round((completed1xMinutes / total1xMinutes) * 100) : 100

  const firstPendingId = pending[0]?.item.id
  const currentPhase = firstPendingId
    ? roadmap.phases.find((ph) => ph.itemIds.includes(firstPendingId)) ?? null
    : null

  return {
    days,
    today: days[0]?.dateIso === todayIso ? days[0] : null,
    currentPhaseId: currentPhase?.id ?? null,
    remainingMinutes,
    remainingDays: days.length,
    completionDateIso: days.length > 0 ? days[days.length - 1].dateIso : todayIso,
    completionPercentage,
    streakDays: computeStreak(progress, todayIso),
  }
}
