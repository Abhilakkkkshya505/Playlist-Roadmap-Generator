import { useState, type FormEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useAppStore } from '../../app/store'
import { useSeoMeta } from '../../app/useSeoMeta'
import { computeSchedule } from '../../domain/scheduler'
import type { Roadmap } from '../../domain/types'

function mapApiRoadmap(raw: Record<string, unknown>): Roadmap {
  const itemsRaw = (raw.items as Array<Record<string, unknown>>) ?? []
  const phasesRaw = (raw.phases as Array<Record<string, unknown>>) ?? []
  return {
    id: String(raw.id),
    schemaVersion: Number(raw.schema_version ?? 1),
    playlistId: String(raw.playlist_id),
    title: String(raw.title),
    channel: String(raw.channel),
    sourceUrl: String(raw.source_url),
    createdAt: String(raw.created_at),
    phases: phasesRaw.map((p) => ({
      id: String(p.id),
      order: Number(p.order),
      name: String(p.name),
      summary: String(p.summary),
      learningObjectives: (p.learning_objectives as string[]) ?? [],
      itemIds: (p.item_ids as string[]) ?? [],
    })),
    items: itemsRaw.map((it) => {
      const rawAssignments = (it.assignments as Array<Record<string, unknown>>) ?? []
      return {
        id: String(it.id),
        videoId: String(it.video_id),
        position: Number(it.position),
        title: String(it.title),
        url: String(it.url),
        durationSeconds: Number(it.duration_seconds),
        takeaway: String(it.takeaway),
        practiceTask: String(it.practice_task),
        practiceMinutes: Number(it.practice_minutes),
        transcriptSource: (it.transcript_source as 'manual' | 'auto' | 'none') ?? 'none',
        assignments: rawAssignments.map((a) => ({
          id: String(a.id),
          title: String(a.title),
          goal: String(a.goal),
          scenario: String(a.scenario),
          difficulty: (a.difficulty as 'easy' | 'medium' | 'hard') ?? 'medium',
          estimatedMinutes: Number(a.estimated_minutes ?? 15),
          taskType: String(a.task_type ?? 'build'),
          steps: (a.steps as string[]) ?? [],
          doneWhen: String(a.done_when ?? ''),
          hint: (a.hint as string | null) ?? null,
          timestamp: String(a.timestamp ?? '00:00'),
          concepts: (a.concepts as string[]) ?? [],
          prerequisites: (a.prerequisites as string[]) ?? [],
          sources: ((a.sources as Array<Record<string, unknown>>) ?? []).map((s) => ({
            label: String(s.label),
            url: String(s.url),
          })),
        })),
      }
    }),
  }
}

export function HomePage() {
  useSeoMeta({
    title: 'Generate a Study Roadmap — Playlist Roadmap Generator',
    description: 'Paste any public or unlisted YouTube playlist URL to generate topic phases, practice assignments, and a daily study schedule.',
    canonicalPath: '/app',
  })
  const [searchParams] = useSearchParams()
  const [url, setUrl] = useState(() => searchParams.get('url') ?? '')
  const [stage, setStage] = useState<string | null>(null)
  const [statusMsg, setStatusMsg] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [ambiguousUrl, setAmbiguousUrl] = useState<string | null>(null)
  const navigate = useNavigate()
  const { roadmaps, addRoadmap } = useAppStore()
  const todayIso = new Date().toISOString().slice(0, 10)

  async function startGeneration(trimmed: string) {
    setAmbiguousUrl(null)
    setError(null)
    setStage('queued')
    setStatusMsg('Starting job...')

    try {
      const res = await fetch('/api/roadmaps', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: trimmed }),
      })
      if (!res.ok) throw new Error('Failed to start roadmap generation.')
      const { jobId } = (await res.json()) as { jobId: string }

      const ev = new EventSource(`/api/jobs/${jobId}/events`)
      ev.onmessage = async (msg) => {
        const data = JSON.parse(msg.data) as { stage: string; message: string }
        setStage(data.stage)
        setStatusMsg(data.message)
        if (data.stage === 'done' || data.stage === 'failed') {
          ev.close()
          const jobRes = await fetch(`/api/jobs/${jobId}`)
          const job = (await jobRes.json()) as {
            status: string
            roadmap?: Record<string, unknown>
            error?: { message: string }
          }
          if (job.status === 'done' && job.roadmap) {
            const roadmap = mapApiRoadmap(job.roadmap)
            await addRoadmap(roadmap)
            setStage(null)
            navigate(`/roadmap/${roadmap.id}`)
          } else {
            setStage(null)
            setError(job.error?.message ?? 'Generation failed.')
          }
        }
      }
      ev.onerror = async () => {
        ev.close()
        // Fallback to polling in case SSE stream timed out on serverless host (up to 3 min)
        for (let attempt = 0; attempt < 90; attempt++) {
          await new Promise((r) => setTimeout(r, 2000))
          try {
            const jobRes = await fetch(`/api/jobs/${jobId}`)
            if (!jobRes.ok) break
            const job = (await jobRes.json()) as {
              status: string
              stage?: string
              message?: string
              roadmap?: Record<string, unknown>
              error?: { message: string }
            }
            if (job.stage) setStage(job.stage)
            if (job.message) setStatusMsg(job.message)
            if (job.status === 'done' && job.roadmap) {
              const roadmap = mapApiRoadmap(job.roadmap)
              await addRoadmap(roadmap)
              setStage(null)
              navigate(`/roadmap/${roadmap.id}`)
              return
            }
            if (job.status === 'failed') {
              setStage(null)
              setError(job.error?.message ?? 'Generation failed.')
              return
            }
          } catch {
            break
          }
        }
        setStage(null)
        setError('Lost connection to server while generating.')
      }
    } catch (err) {
      setStage(null)
      setError(err instanceof Error ? err.message : 'Something went wrong.')
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const trimmed = url.trim()
    const hasList = trimmed.includes('list=')
    const hasVideo = trimmed.includes('v=') || trimmed.includes('youtu.be/')
    if (!hasList && !hasVideo) {
      setError('Please paste a YouTube playlist URL (?list=...) or single video URL (watch?v=... or youtu.be/...).')
      return
    }
    if (hasList && hasVideo) {
      setError(null)
      setAmbiguousUrl(trimmed)
      return
    }
    void startGeneration(trimmed)
  }

  function stripListParam(raw: string): string {
    try {
      const u = new URL(raw)
      u.searchParams.delete('list')
      u.searchParams.delete('index')
      return u.toString()
    } catch {
      return raw
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8 py-8">
      <div className="space-y-2">
        <h1 className="font-display text-3xl tracking-tight sm:text-4xl">
          Turn any YouTube playlist into a <span className="whitespace-nowrap rounded-lg bg-amber-300/80 px-2 py-0.5 text-slate-950">study roadmap</span>
        </h1>
        <p className="text-sm text-[var(--muted)]">
          Paste a playlist URL to get topic phases, AI-generated takeaways, practice tasks, and a live day-by-day schedule.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
        <label htmlFor="playlist-url" className="block text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
          YouTube Playlist or Long Video URL
        </label>
        {ambiguousUrl && (
          <div className="flex flex-wrap items-center gap-2 rounded-lg border border-[var(--accent)]/40 bg-[var(--accent)]/10 p-3 text-xs">
            <span className="font-medium">This link has both a video and a playlist. Which would you like?</span>
            <button
              type="button"
              onClick={() => void startGeneration(stripListParam(ambiguousUrl))}
              className="rounded-md bg-[var(--ink)] px-3 py-1 font-semibold text-[var(--bg)]"
            >
              Just this video
            </button>
            <button
              type="button"
              onClick={() => void startGeneration(ambiguousUrl)}
              className="rounded-md border border-[var(--border)] px-3 py-1 font-semibold"
            >
              Full playlist
            </button>
          </div>
        )}
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            id="playlist-url"
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://www.youtube.com/playlist?list=..."
            disabled={stage !== null}
            className="min-h-[44px] flex-1 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 text-sm outline-none focus:border-[var(--accent)]"
          />
          <button
            type="submit"
            disabled={stage !== null}
            className="min-h-[44px] rounded-lg bg-[var(--accent)] px-5 text-sm font-semibold text-white disabled:opacity-50"
          >
            {stage ? 'Generating...' : 'Generate Roadmap'}
          </button>
        </div>

        {stage && (
          <div className="rounded-lg bg-[var(--bg)] px-3 py-2 text-xs text-[var(--muted)]" role="status">
            <span className="font-semibold capitalize text-[var(--ink)]">{stage.replace('_', ' ')}:</span> {statusMsg}
          </div>
        )}
        {error && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-600 dark:text-red-400" role="alert">
            <span>{error}</span>
            <button
              type="submit"
              className="rounded-md bg-red-600 px-3 py-1 text-[11px] font-semibold text-white hover:bg-red-700"
            >
              Retry
            </button>
          </div>
        )}
      </form>

      {roadmaps.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--muted)]">Saved Roadmaps</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {roadmaps.map((rec) => {
              const sched = computeSchedule(rec.roadmap, rec.progress, rec.settings, todayIso)
              return (
                <button
                  key={rec.roadmap.id}
                  onClick={() => navigate(`/roadmap/${rec.roadmap.id}`)}
                  className="flex flex-col gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 text-left transition hover:border-[var(--accent)]"
                >
                  <div className="line-clamp-1 font-semibold">{rec.roadmap.title}</div>
                  <div className="flex justify-between text-xs text-[var(--muted)]">
                    <span>{rec.roadmap.items.length} videos</span>
                    <span>{sched.completionPercentage}% complete</span>
                  </div>
                </button>
              )
            })}
          </div>
        </section>
      )}
    </div>
  )
}
