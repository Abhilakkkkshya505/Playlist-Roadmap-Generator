import { useEffect, useMemo, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import { useAppStore } from '../../app/store'
import { useSeoMeta } from '../../app/useSeoMeta'
import { trackEvent } from '../../app/analytics'
import {
  DAYS_PER_PAGE,
  clampPage,
  getInitialPagination,
  getPageForDay,
  getPaginationAfterProgressChange,
  getVisiblePageDays,
  stepActiveDay,
} from '../../domain/dayPagination'
import {
  MAX_HOURS_PER_DAY,
  computeSchedule,
  solveHoursPerDayForTarget,
} from '../../domain/scheduler'

const HOURS_OPTIONS = [1, 2, 3, 4, 5, 6]
const SPEED_OPTIONS = [1, 1.25, 1.5, 1.75, 2]

function smartAssignment(title: string): string {
  const t = title.toLowerCase()
  if (t.includes('hyperlink') || t.includes('link'))
    return 'Create an HTML page with an internal anchor jump link, a mailto link, and an external link using target="_blank" rel="noopener noreferrer".'
  if (t.includes('image') || t.includes('img'))
    return 'Add a responsive image with descriptive alt text, explicit width/height, and wrap it in <figure> with a <figcaption>.'
  if (t.includes('audio') || t.includes('music'))
    return 'Embed an <audio controls> player with a fallback message, and test the loop and muted attributes in your browser.'
  if (t.includes('video'))
    return 'Embed a <video controls> element with a poster image, fallback text, and test playback controls.'
  if (t.includes('form') || t.includes('input'))
    return 'Build a small contact form with labeled name, email, and message fields using native HTML validation (required, type="email").'
  if (t.includes('table'))
    return 'Create a 3-column weekly schedule table using <thead>, <tbody>, <th>, and <td>.'
  if (t.includes('list'))
    return 'Build a page combining an unordered list, an ordered list, and one nested list.'
  if (t.includes('css') || t.includes('style') || t.includes('color') || t.includes('font'))
    return `Style a small card component applying the techniques from "${title}", then tweak spacing and contrast in DevTools.`
  if (t.includes('html') && (t.includes('beginner') || t.includes('intro')))
    return 'Create a valid index.html from scratch with <!DOCTYPE html>, semantic <header>/<main>/<footer>, a heading, paragraph, and list—then open it in your browser.'
  return `Build a small working mini-project from "${title}" without pausing the video to copy-paste, test two different inputs, and write down one thing that broke or surprised you.`
}

export function RoadmapPage() {
  const [copiedType, setCopiedType] = useState<'plan' | 'progress' | null>(null)
  useSeoMeta({
    title: 'Your Roadmap — Playlist Roadmap Generator',
    description: 'Your personal YouTube playlist study roadmap stored locally in this browser.',
    noIndex: true,
  })
  const { id } = useParams<{ id: string }>()
  const {
    roadmaps,
    toggleVideo,
    toggleTask,
    toggleAssignment,
    replaceAssignment,
    setAssignmentFeedback,
    toggleSkip,
    setPracticeMinutes,
    updateSettings,
  } = useAppStore()
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<'all' | 'remaining' | 'completed' | 'skipped'>('all')
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({})
  const [showAllDays, setShowAllDays] = useState(false)
  const [planView, setPlanView] = useState<'normal' | 'calendar'>('normal')
  const [activeDayNumber, setActiveDayNumber] = useState(1)
  const [expandedAssignments, setExpandedAssignments] = useState<Record<string, boolean>>({})
  const [visibleHints, setVisibleHints] = useState<Record<string, boolean>>({})
  const [regenBusy, setRegenBusy] = useState<string | null>(null)
  const [regenError, setRegenError] = useState<string | null>(null)
  const [currentPage, setCurrentPage] = useState(0)
  const [targetNotice, setTargetNotice] = useState<string | null>(null)
  const initializedIdRef = useRef<string | null>(null)
  const prevCompletedRef = useRef<Set<string>>(new Set())
  const pageStateRef = useRef({ page: 0, activeDayNumber: 1 })
  pageStateRef.current = { page: currentPage, activeDayNumber }
  const stripRef = useRef<HTMLDivElement | null>(null)
  const dayButtonRefs = useRef<Record<number, HTMLButtonElement | null>>({})
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(false)

  const record = roadmaps.find((r) => r.roadmap.id === id)
  const todayIso = new Date().toISOString().slice(0, 10)

  const schedule = useMemo(() => {
    if (!record) return null
    return computeSchedule(record.roadmap, record.progress, record.settings, todayIso)
  }, [record, todayIso])

  const completedItemIds = useMemo(() => {
    const done = new Set<string>()
    for (const day of schedule?.days ?? []) {
      for (const entry of day.entries) {
        if (entry.completed) done.add(entry.itemId)
      }
    }
    return done
  }, [schedule])

  useEffect(() => {
    if (!record || !schedule || schedule.days.length === 0) return

    if (initializedIdRef.current !== record.roadmap.id) {
      initializedIdRef.current = record.roadmap.id
      prevCompletedRef.current = new Set(completedItemIds)
      const initial = getInitialPagination(schedule.days)
      setActiveDayNumber(initial.activeDayNumber)
      setCurrentPage(initial.page)
      return
    }

    let newlyCompleted = false
    let newlyUncompleted = false
    for (const itemId of completedItemIds) {
      if (!prevCompletedRef.current.has(itemId)) {
        newlyCompleted = true
        break
      }
    }
    for (const itemId of prevCompletedRef.current) {
      if (!completedItemIds.has(itemId)) {
        newlyUncompleted = true
        break
      }
    }
    prevCompletedRef.current = new Set(completedItemIds)

    if (!newlyCompleted && !newlyUncompleted) return

    const next = getPaginationAfterProgressChange(
      schedule.days,
      pageStateRef.current,
      newlyCompleted ? 'tick' : 'untick',
    )
    setCurrentPage(next.page)
    setActiveDayNumber(next.activeDayNumber)
  }, [record, schedule, completedItemIds])

  const updateStripScroll = () => {
    const el = stripRef.current
    if (!el) return
    setCanScrollLeft(el.scrollLeft > 1)
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 1)
  }

  useEffect(() => {
    updateStripScroll()
    const el = stripRef.current
    if (!el) return
    window.addEventListener('resize', updateStripScroll)
    return () => window.removeEventListener('resize', updateStripScroll)
  }, [schedule?.days.length])

  useEffect(() => {
    if (!schedule || schedule.days.length === 0) return
    const clamped = Math.max(1, Math.min(schedule.days.length, activeDayNumber))
    const btn = dayButtonRefs.current[clamped]
    if (btn && typeof btn.scrollIntoView === 'function') {
      btn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' })
    }
  }, [activeDayNumber, schedule?.days.length])

  if (!record || !schedule) {
    return <div className="py-12 text-center text-sm text-[var(--muted)]">Roadmap not found.</div>
  }

  const { roadmap, progress, settings } = record
  const nextEntry = schedule.today?.entries[0] ?? schedule.days[0]?.entries[0]
  const nextItem = nextEntry ? roadmap.items.find((i) => i.id === nextEntry.itemId) : null
  const clampedActiveDay = schedule.days.length > 0
    ? Math.max(1, Math.min(schedule.days.length, activeDayNumber))
    : 1
  const visiblePage = getVisiblePageDays(schedule.days, currentPage)
  const displayedDays = showAllDays ? schedule.days : visiblePage.days

  const selectDay = (dayNumber: number) => {
    setActiveDayNumber(dayNumber)
    setCurrentPage(getPageForDay(schedule.days, dayNumber))
  }

  const handleStepDay = (delta: number) => {
    const next = stepActiveDay(schedule.days, clampedActiveDay, delta)
    setActiveDayNumber(next.activeDayNumber)
    setCurrentPage(next.page)
  }

  const handlePageChange = (nextPage: number) => {
    setCurrentPage(clampPage(nextPage, schedule.days.length))
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-16">
      <header className="space-y-3">
        <div className="text-xs text-[var(--muted)]">
          From <strong className="text-[var(--ink)]">{roadmap.title}</strong> · {roadmap.channel}
        </div>
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
          Finish in {schedule.remainingDays} {schedule.remainingDays === 1 ? 'day' : 'days'}
        </h1>
        <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--muted)]">
          <span>{schedule.completionPercentage}% complete</span>
          <span>{Math.round(schedule.remainingMinutes / 60)}h {schedule.remainingMinutes % 60}m left</span>
          <span>Finish: {schedule.completionDateIso}</span>
          <span>Streak: {schedule.streakDays}d</span>
          <button
            type="button"
            onClick={() => {
              const shareUrl = `https://playlist-roadmap-generator.vercel.app/app?url=${encodeURIComponent(roadmap.sourceUrl)}&utm_source=share&utm_medium=roadmap`
              void navigator.clipboard?.writeText(shareUrl)
              trackEvent('share_clicked', { share_type: 'plan_link' })
              setCopiedType('plan')
              setTimeout(() => setCopiedType((c) => (c === 'plan' ? null : c)), 2000)
            }}
            className="rounded-lg border border-[var(--border)] px-2.5 py-1 text-[11px] font-semibold text-[var(--ink)] hover:border-[var(--accent)]"
          >
            {copiedType === 'plan' ? 'Copied!' : 'Share Plan'}
          </button>
          <button
            type="button"
            onClick={() => {
              const shareUrl = `https://playlist-roadmap-generator.vercel.app/app?url=${encodeURIComponent(roadmap.sourceUrl)}&utm_source=share&utm_medium=progress`
              const text = `Studying "${roadmap.title}" — ${schedule.completionPercentage}% complete (${schedule.streakDays}d streak) with Playlist Roadmap Generator: ${shareUrl}`
              void navigator.clipboard?.writeText(text)
              trackEvent('share_clicked', { share_type: 'progress_summary' })
              setCopiedType('progress')
              setTimeout(() => setCopiedType((c) => (c === 'progress' ? null : c)), 2000)
            }}
            className="rounded-lg border border-[var(--border)] px-2.5 py-1 text-[11px] font-semibold text-[var(--ink)] hover:border-[var(--accent)]"
          >
            {copiedType === 'progress' ? 'Copied!' : 'Copy Progress'}
          </button>
        </div>

        {/* Day progress bar (fixed-size, scrollable) */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => stripRef.current?.scrollBy({ left: -240, behavior: 'smooth' })}
            disabled={!canScrollLeft}
            aria-label="Scroll days left"
            className="flex h-11 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] text-sm font-bold text-[var(--muted)] hover:text-[var(--ink)] disabled:opacity-40 sm:h-10"
          >
            ‹
          </button>
          <div
            ref={stripRef}
            onScroll={updateStripScroll}
            className="flex min-w-0 flex-1 gap-1.5 overflow-x-auto scroll-smooth rounded-xl border border-[var(--border)] bg-[var(--surface)] p-1.5"
          >
            {schedule.days.map((d) => {
              const isCurrent = d.dayNumber === clampedActiveDay
              const isCompleted = d.entries.length > 0 && d.entries.every((e) => e.completed)
              return (
                <button
                  key={d.dayNumber}
                  ref={(el) => {
                    dayButtonRefs.current[d.dayNumber] = el
                  }}
                  type="button"
                  onClick={() => selectDay(d.dayNumber)}
                  title={`Day ${d.dayNumber} (${d.totalMinutes}m)${isCompleted ? ' · completed' : ''}`}
                  aria-current={isCurrent ? 'date' : undefined}
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-xs font-bold transition sm:h-10 sm:w-10 ${
                    isCurrent
                      ? 'bg-amber-400 text-slate-950 ring-2 ring-[var(--accent)]/50'
                      : isCompleted
                        ? 'bg-[var(--accent)] text-white'
                        : 'bg-[var(--bg)] text-[var(--muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  {d.dayNumber}
                </button>
              )
            })}
          </div>
          <button
            type="button"
            onClick={() => stripRef.current?.scrollBy({ left: 240, behavior: 'smooth' })}
            disabled={!canScrollRight}
            aria-label="Scroll days right"
            className="flex h-11 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] text-sm font-bold text-[var(--muted)] hover:text-[var(--ink)] disabled:opacity-40 sm:h-10"
          >
            ›
          </button>
        </div>
      </header>

      {nextItem && (
        <section className="flex flex-col justify-between gap-4 rounded-xl bg-slate-900 p-5 text-white sm:flex-row sm:items-center">
          <div className="space-y-1">
            <div className="text-xs text-slate-400">Up next</div>
            <div className="font-semibold">{nextItem.title}</div>
          </div>
          <a
            href={nextItem.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-lg bg-amber-400 px-4 text-xs font-bold text-slate-950"
          >
            Watch on YouTube
          </a>
        </section>
      )}

      {/* Controls */}
      <section className="flex flex-wrap items-center gap-4">
        <div className="space-y-1">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">Hours a day</div>
          <div className="flex rounded-lg border border-[var(--border)] bg-[var(--surface)] p-1">
            {HOURS_OPTIONS.map((h) => (
              <button
                key={h}
                onClick={() => updateSettings(roadmap.id, { hoursPerDay: h })}
                className={`min-h-[36px] rounded-md px-2.5 text-xs font-semibold ${
                  settings.hoursPerDay === h ? 'bg-[var(--accent)] text-white' : 'text-[var(--muted)]'
                }`}
              >
                {h}h
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">Playback speed</div>
          <div className="flex rounded-lg border border-[var(--border)] bg-[var(--surface)] p-1">
            {SPEED_OPTIONS.map((sp) => (
              <button
                key={sp}
                onClick={() => updateSettings(roadmap.id, { playbackSpeed: sp })}
                className={`min-h-[36px] rounded-md px-2.5 text-xs font-semibold ${
                  settings.playbackSpeed === sp ? 'bg-[var(--accent)] text-white' : 'text-[var(--muted)]'
                }`}
              >
                {sp}×
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1">
          <label htmlFor="target-days" className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
            Finish in (days)
          </label>
          <input
            id="target-days"
            type="number"
            min={1}
            max={365}
            value={schedule.days.length || 1}
            onChange={(e) => {
              const target = Math.max(1, Math.min(365, Number(e.target.value) || 1))
              const result = solveHoursPerDayForTarget(roadmap, progress, settings, todayIso, target)
              setTargetNotice(
                result.achievable
                  ? null
                  : `Can't fit in ${target} ${target === 1 ? 'day' : 'days'} (max ${MAX_HOURS_PER_DAY}h/day). Showing shortest plan: ${result.achievedDays} days.`,
              )
              void updateSettings(roadmap.id, { hoursPerDay: result.hoursPerDay })
            }}
            className="min-h-[44px] w-24 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-semibold"
          />
          {targetNotice && (
            <p className="max-w-xs text-[11px] font-medium text-amber-600 dark:text-amber-400">
              {targetNotice}
            </p>
          )}
        </div>
      </section>

      {/* Day-by-day plan */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold">Day-by-day plan</h2>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-0.5 text-xs">
              <button
                type="button"
                onClick={() => handleStepDay(-1)}
                disabled={clampedActiveDay <= 1}
                className="rounded-md px-2 py-1 font-semibold text-[var(--muted)] disabled:opacity-40"
              >
                ← Prev
              </button>
              <button
                type="button"
                onClick={() => handleStepDay(1)}
                disabled={clampedActiveDay >= schedule.days.length}
                className="rounded-md px-2 py-1 font-semibold text-[var(--accent)] disabled:opacity-40"
              >
                Next day →
              </button>
            </div>
            <div className="flex rounded-lg border border-[var(--border)] bg-[var(--surface)] p-0.5 text-xs">
              <button
                onClick={() => setPlanView('normal')}
                className={`rounded-md px-2.5 py-1 font-semibold ${planView === 'normal' ? 'bg-[var(--accent)] text-white' : 'text-[var(--muted)]'}`}
              >
                Normal
              </button>
              <button
                onClick={() => setPlanView('calendar')}
                className={`rounded-md px-2.5 py-1 font-semibold ${planView === 'calendar' ? 'bg-[var(--accent)] text-white' : 'text-[var(--muted)]'}`}
              >
                Calendar
              </button>
            </div>
            {planView === 'normal' && schedule.days.length > DAYS_PER_PAGE && (
              <button
                onClick={() => setShowAllDays((v) => !v)}
                className="text-xs font-semibold text-[var(--accent)] hover:underline"
              >
                {showAllDays ? 'Show 6 days at a time' : `Show all ${schedule.days.length} days`}
              </button>
            )}
          </div>
        </div>

        {planView === 'normal' ? (
          <div className="space-y-3">
            <div
              key={showAllDays ? 'all' : `page-${visiblePage.page}`}
              className="day-page-enter grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
            >
              {displayedDays.map((day) => (
                <div
                  key={day.dayNumber}
                  className={`rounded-xl border bg-[var(--surface)] p-4 ${
                    day.dayNumber === clampedActiveDay ? 'border-2 border-[var(--accent)]' : 'border-[var(--border)]'
                  }`}
                >
                  <div className="mb-2 flex justify-between text-xs font-bold">
                    <span className={day.dayNumber === clampedActiveDay ? 'rounded bg-amber-300/80 px-1.5 py-0.5 text-slate-950' : ''}>
                      {day.dayNumber === clampedActiveDay ? `Current · Day ${day.dayNumber}` : `Day ${day.dayNumber}`}
                    </span>
                    <span className="text-[var(--muted)]">{day.totalMinutes}m</span>
                  </div>
                  <ul className="space-y-1.5 text-xs">
                    {day.entries.map((entry, idx) => {
                      const itemUrl = roadmap.items.find((it) => it.id === entry.itemId)?.url
                      return (
                        <li key={`${entry.itemId}-${idx}`} className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={async () => {
                              // Sequential awaits avoid stale get().roadmaps overwrite in store.ts
                              await toggleVideo(roadmap.id, entry.itemId)
                              await toggleTask(roadmap.id, entry.itemId)
                            }}
                            className={`flex min-w-0 flex-1 justify-between gap-2 rounded px-1 py-0.5 text-left hover:bg-[var(--bg)] ${
                              entry.completed ? 'text-[var(--muted)] line-through' : ''
                            }`}
                          >
                            <span className="truncate">
                              {entry.completed ? '☑ ' : '☐ '}
                              {entry.resumeFromMinute
                                ? `${entry.title} (from ${entry.resumeFromMinute}m)`
                                : entry.title}
                            </span>
                            <span className="shrink-0 text-[var(--muted)]">{entry.videoMinutes + entry.practiceMinutes}m</span>
                          </button>
                          {itemUrl && (
                            <a
                              href={itemUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="Watch on YouTube"
                              aria-label={`Watch ${entry.title} on YouTube`}
                              className="inline-flex shrink-0 items-center rounded p-0.5 text-red-500 hover:bg-[var(--bg)] hover:text-red-400"
                            >
                              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current" aria-hidden="true">
                                <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2C0 8.1 0 12 0 12s0 3.9.5 5.8a3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1c.5-1.9.5-5.8.5-5.8s0-3.9-.5-5.8zM9.6 15.6V8.4l6.3 3.6-6.3 3.6z" />
                              </svg>
                            </a>
                          )}
                        </li>
                      )
                    })}
                  </ul>
                </div>
              ))}
            </div>
            {!showAllDays && schedule.days.length > DAYS_PER_PAGE && (
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => handlePageChange(visiblePage.page - 1)}
                  disabled={visiblePage.page <= 0}
                  className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 font-semibold text-[var(--muted)] disabled:opacity-40"
                >
                  ← Previous 6 days
                </button>
                <span className="font-semibold text-[var(--muted)]">{visiblePage.label}</span>
                <button
                  type="button"
                  onClick={() => handlePageChange(visiblePage.page + 1)}
                  disabled={visiblePage.page >= visiblePage.pageCount - 1}
                  className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 font-semibold text-[var(--accent)] disabled:opacity-40"
                >
                  Next 6 days →
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-7 gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3 text-xs">
            {schedule.days.map((day) => (
              <div
                key={day.dayNumber}
                className={`min-h-[84px] rounded-lg border p-2 ${
                  day.dateIso === todayIso ? 'border-[var(--accent)] bg-[var(--bg)]' : 'border-[var(--border)]'
                }`}
              >
                <div className="flex justify-between font-bold">
                  <span>{day.dateIso.slice(5)}</span>
                  <span className="text-[var(--muted)]">{day.totalMinutes}m</span>
                </div>
                <div className="mt-1 truncate text-[11px] text-[var(--muted)]">
                  {day.entries.length === 0 ? 'Done today' : `${day.entries.length} item(s)`}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Phases & Items */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-bold">Every video, by phase</h2>
          <div className="flex flex-wrap gap-2">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search videos..."
              className="min-h-[38px] rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-xs"
            />
            {(['all', 'remaining', 'completed', 'skipped'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`min-h-[38px] rounded-lg border px-3 text-xs font-medium capitalize ${
                  filter === f
                    ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                    : 'border-[var(--border)] bg-[var(--surface)] text-[var(--muted)]'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {roadmap.phases.map((phase) => {
          const isCollapsed = collapsed[phase.id] ?? false
          const phaseItems = phase.itemIds
            .map((iid) => roadmap.items.find((it) => it.id === iid))
            .filter((it): it is NonNullable<typeof it> => Boolean(it))
            .filter((it) => {
              if (search && !it.title.toLowerCase().includes(search.toLowerCase())) return false
              const p = progress[it.id] ?? {}
              if (filter === 'skipped') return Boolean(p.skipped)
              if (filter === 'completed') return Boolean(p.videoCompletedAt)
              if (filter === 'remaining') return !p.videoCompletedAt && !p.skipped
              return true
            })

          return (
            <div key={phase.id} className="rounded-xl border border-[var(--border)] bg-[var(--surface)]">
              <button
                onClick={() => setCollapsed((c) => ({ ...c, [phase.id]: !isCollapsed }))}
                className="flex w-full items-center justify-between p-4 text-left"
              >
                <div>
                  <div className="text-sm font-bold">{phase.order}. {phase.name}</div>
                  <div className="text-xs text-[var(--muted)]">{phase.summary}</div>
                </div>
                <span className="text-xs text-[var(--muted)]">{isCollapsed ? 'Expand' : 'Collapse'}</span>
              </button>

              {!isCollapsed && (
                <div className="divide-y divide-[var(--border)] border-t border-[var(--border)]">
                  {phaseItems.map((item) => {
                    const p = progress[item.id] ?? {}
                    const minsAtSpeed = Math.max(1, Math.round(item.durationSeconds / 60 / settings.playbackSpeed))
                    return (
                      <div key={item.id} className={`space-y-2 p-4 ${p.skipped ? 'opacity-50' : ''}`}>
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-2.5 text-sm font-semibold">
                            <input
                              type="checkbox"
                              checked={Boolean(p.videoCompletedAt)}
                              onChange={() => toggleVideo(roadmap.id, item.id)}
                              className="mt-1 h-4 w-4 cursor-pointer"
                            />
                            <a
                              href={item.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="Watch on YouTube"
                              aria-label={`Watch ${item.title} on YouTube`}
                              className="mt-0.5 inline-flex shrink-0 items-center text-red-500 hover:text-red-400"
                            >
                              <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                                <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2C0 8.1 0 12 0 12s0 3.9.5 5.8a3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1c.5-1.9.5-5.8.5-5.8s0-3.9-.5-5.8zM9.6 15.6V8.4l6.3 3.6-6.3 3.6z" />
                              </svg>
                            </a>
                            <a
                              href={item.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="hover:underline"
                            >
                              {item.position}. {item.title}
                            </a>
                          </div>
                          <div className="flex shrink-0 items-center gap-2 text-xs text-[var(--muted)]">
                            <span>{minsAtSpeed}m</span>
                            <button
                              onClick={() => toggleSkip(roadmap.id, item.id)}
                              className="rounded border border-[var(--border)] px-2 py-1 hover:text-[var(--ink)]"
                            >
                              {p.skipped ? 'Unskip' : 'Skip'}
                            </button>
                          </div>
                        </div>
                        <p className="pl-6 text-xs text-[var(--muted)]">
                          <span className="mr-1.5 rounded bg-[var(--bg)] px-1.5 py-0.5 text-[10px] font-semibold">AI</span>
                          {item.transcriptSource === 'none' && (
                            <span className="mr-1.5 rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-amber-600 dark:text-amber-400">
                              Based on title only
                            </span>
                          )}
                          {item.takeaway.startsWith('Key concept covered in video ')
                            ? `Understand the core concepts and workflow in "${item.title}".`
                            : item.takeaway}
                        </p>

                        {item.assignments && item.assignments.length > 0 ? (
                          <div className="space-y-2 pl-6">
                            {(() => {
                              const list = item.assignments
                              const doneCount = list.filter((a) => Boolean(p.assignmentsCompleted?.[a.id])).length
                              const totalMins = list.reduce((acc, a) => acc + a.estimatedMinutes, 0)
                              const isOpen = expandedAssignments[item.id] ?? true
                              return (
                                <>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setExpandedAssignments((prev) => ({ ...prev, [item.id]: !isOpen }))
                                    }
                                    className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[var(--ink)]"
                                  >
                                    <span>{isOpen ? '▼' : '▶'} Assignments ({list.length})</span>
                                    <span className="rounded bg-[var(--bg)] px-2 py-0.5 text-[11px] font-medium text-[var(--muted)]">
                                      {doneCount}/{list.length} completed · {totalMins} min
                                    </span>
                                  </button>

                                  {regenError && <p className="text-[11px] text-red-500">{regenError}</p>}

                                  {isOpen && (
                                    <div className="space-y-3">
                                      {list.map((a) => {
                                        const isDone = Boolean(p.assignmentsCompleted?.[a.id])
                                        const fb = p.assignmentFeedback?.[a.id]
                                        const hintOpen = Boolean(visibleHints[a.id])
                                        const handleRegen = async (direction: 'regenerate' | 'easier' | 'harder') => {
                                          if (isDone && !window.confirm('This assignment is already completed. Replace it?')) {
                                            return
                                          }
                                          setRegenBusy(a.id)
                                          setRegenError(null)
                                          try {
                                            const res = await fetch('/api/assignments/regenerate', {
                                              method: 'POST',
                                              headers: { 'Content-Type': 'application/json' },
                                              body: JSON.stringify({
                                                video_id: item.videoId,
                                                video_title: item.title,
                                                duration_seconds: item.durationSeconds,
                                                direction,
                                                current_title: a.title,
                                              }),
                                            })
                                            if (!res.ok) throw new Error('Could not regenerate assignment.')
                                            const data = (await res.json()) as { assignment: Record<string, unknown> }
                                            const raw = data.assignment
                                            await replaceAssignment(roadmap.id, item.id, a.id, {
                                              id: a.id,
                                              title: String(raw.title),
                                              goal: String(raw.goal),
                                              scenario: String(raw.scenario),
                                              difficulty: (raw.difficulty as 'easy' | 'medium' | 'hard') ?? 'medium',
                                              estimatedMinutes: Number(raw.estimated_minutes ?? 15),
                                              taskType: String(raw.task_type ?? 'build'),
                                              steps: (raw.steps as string[]) ?? [],
                                              doneWhen: String(raw.done_when ?? ''),
                                              hint: (raw.hint as string | null) ?? null,
                                              timestamp: String(raw.timestamp ?? '00:00'),
                                              concepts: (raw.concepts as string[]) ?? [],
                                              prerequisites: (raw.prerequisites as string[]) ?? [],
                                              sources: ((raw.sources as Array<Record<string, unknown>>) ?? []).map((s) => ({
                                                label: String(s.label),
                                                url: String(s.url),
                                              })),
                                            })
                                          } catch (err) {
                                            setRegenError(err instanceof Error ? err.message : 'Regeneration failed.')
                                          } finally {
                                            setRegenBusy(null)
                                          }
                                        }

                                        return (
                                          <div
                                            key={a.id}
                                            className={`space-y-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 text-xs ${
                                              isDone ? 'opacity-70' : ''
                                            }`}
                                          >
                                            <div className="flex flex-wrap items-start justify-between gap-2">
                                              <label className="flex cursor-pointer items-start gap-2 font-semibold">
                                                <input
                                                  type="checkbox"
                                                  checked={isDone}
                                                  onChange={() => void toggleAssignment(roadmap.id, item.id, a.id)}
                                                  className="mt-0.5 h-4 w-4"
                                                />
                                                <span className={isDone ? 'line-through' : ''}>{a.title}</span>
                                              </label>
                                              <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                                                <span className="rounded bg-[var(--surface)] px-2 py-0.5 font-medium capitalize">{a.taskType.replace('_', ' ')}</span>
                                                <span className="rounded bg-[var(--surface)] px-2 py-0.5 font-medium capitalize">{a.difficulty}</span>
                                                <span className="rounded bg-[var(--surface)] px-2 py-0.5 text-[var(--muted)]">{a.estimatedMinutes}m</span>
                                                <span className="rounded bg-[var(--surface)] px-2 py-0.5 text-[var(--muted)]">@{a.timestamp}</span>
                                              </div>
                                            </div>
                                            <p className="text-[var(--muted)]"><strong className="text-[var(--ink)]">Goal:</strong> {a.goal}</p>
                                            <p className="text-[var(--muted)]"><strong className="text-[var(--ink)]">Scenario:</strong> {a.scenario}</p>
                                            {a.steps.length > 0 && (
                                              <ol className="list-decimal space-y-1 pl-5 text-[var(--muted)]">
                                                {a.steps.map((st, idx) => (
                                                  <li key={idx}>{st}</li>
                                                ))}
                                              </ol>
                                            )}
                                            <p className="text-[var(--muted)]"><strong className="text-[var(--ink)]">Done when:</strong> {a.doneWhen}</p>
                                            {a.hint && (
                                              <div>
                                                <button
                                                  type="button"
                                                  onClick={() => setVisibleHints((h) => ({ ...h, [a.id]: !hintOpen }))}
                                                  className="text-[11px] font-semibold text-[var(--accent)] hover:underline"
                                                >
                                                  {hintOpen ? 'Hide hint' : 'Show hint'}
                                                </button>
                                                {hintOpen && <p className="mt-1 text-[11px] text-[var(--muted)]">{a.hint}</p>}
                                              </div>
                                            )}
                                            {a.sources.length > 0 && (
                                              <div className="flex flex-wrap gap-2 text-[11px]">
                                                {a.sources.map((src) => (
                                                  <a
                                                    key={src.url}
                                                    href={src.url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="text-[var(--accent)] hover:underline"
                                                  >
                                                    {src.label} ↗
                                                  </a>
                                                ))}
                                              </div>
                                            )}
                                            <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[11px]">
                                              <button
                                                type="button"
                                                disabled={regenBusy === a.id}
                                                onClick={() => void handleRegen('regenerate')}
                                                className="rounded border border-[var(--border)] bg-[var(--surface)] px-2 py-1 hover:border-[var(--accent)] disabled:opacity-50"
                                              >
                                                {regenBusy === a.id ? 'Updating...' : 'Regenerate'}
                                              </button>
                                              <button
                                                type="button"
                                                disabled={regenBusy === a.id}
                                                onClick={() => {
                                                  void setAssignmentFeedback(roadmap.id, item.id, a.id, 'too_easy')
                                                  void handleRegen('harder')
                                                }}
                                                className={`rounded border px-2 py-1 ${fb === 'too_easy' ? 'border-[var(--accent)] text-[var(--accent)]' : 'border-[var(--border)] bg-[var(--surface)]'}`}
                                              >
                                                Too Easy
                                              </button>
                                              <button
                                                type="button"
                                                disabled={regenBusy === a.id}
                                                onClick={() => {
                                                  void setAssignmentFeedback(roadmap.id, item.id, a.id, 'too_hard')
                                                  void handleRegen('easier')
                                                }}
                                                className={`rounded border px-2 py-1 ${fb === 'too_hard' ? 'border-[var(--accent)] text-[var(--accent)]' : 'border-[var(--border)] bg-[var(--surface)]'}`}
                                              >
                                                Too Hard
                                              </button>
                                              <button
                                                type="button"
                                                onClick={() => void setAssignmentFeedback(roadmap.id, item.id, a.id, 'helpful')}
                                                className={`rounded border px-2 py-1 ${fb === 'helpful' ? 'border-emerald-500 text-emerald-500' : 'border-[var(--border)] bg-[var(--surface)]'}`}
                                              >
                                                Very Helpful
                                              </button>
                                              <button
                                                type="button"
                                                onClick={() => void setAssignmentFeedback(roadmap.id, item.id, a.id, 'not_relevant')}
                                                className={`rounded border px-2 py-1 ${fb === 'not_relevant' ? 'border-red-500 text-red-500' : 'border-[var(--border)] bg-[var(--surface)]'}`}
                                              >
                                                Not Relevant
                                              </button>
                                            </div>
                                          </div>
                                        )
                                      })}
                                    </div>
                                  )}
                                </>
                              )
                            })()}
                          </div>
                        ) : (
                          <div className="flex flex-wrap items-center justify-between gap-2 pl-6 text-xs">
                            <label className="flex cursor-pointer items-center gap-2">
                              <input
                                type="checkbox"
                                checked={Boolean(p.taskCompletedAt)}
                                onChange={() => toggleTask(roadmap.id, item.id)}
                                className="h-4 w-4"
                              />
                              <span>
                                {item.practiceTask.startsWith('Build a small example applying video ')
                                  ? smartAssignment(item.title)
                                  : item.practiceTask}
                              </span>
                            </label>
                            <div className="flex items-center gap-1 text-[var(--muted)]">
                              <input
                                type="number"
                                min={0}
                                max={180}
                                value={p.practiceMinutesOverride ?? item.practiceMinutes}
                                onChange={(e) => setPracticeMinutes(roadmap.id, item.id, Number(e.target.value))}
                                aria-label="Practice minutes"
                                className="w-14 rounded border border-[var(--border)] bg-[var(--bg)] px-1.5 py-0.5 text-right text-xs"
                              />
                              <span>min</span>
                            </div>
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )
        })}
      </section>
    </div>
  )
}
