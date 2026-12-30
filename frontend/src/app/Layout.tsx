import { useEffect, useState, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAppStore } from './store'
import { computeSchedule } from '../domain/scheduler'

export function Layout({ children }: { children: ReactNode }) {
  const { roadmaps, loadAll } = useAppStore()
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()
  const todayIso = new Date().toISOString().slice(0, 10)

  useEffect(() => {
    void loadAll()
  }, [loadAll])

  return (
    <div className="flex min-h-screen">
      <aside
        className={`${
          mobileOpen ? 'fixed inset-y-0 left-0 z-40 flex' : 'hidden'
        } w-64 shrink-0 flex-col border-r border-[var(--border)] bg-[var(--sidebar-bg)] p-3 md:static md:flex`}
      >
        <div className="mb-3 flex items-center justify-between px-2">
          <Link to="/" className="text-sm font-bold tracking-tight">
            Playlist Roadmap
          </Link>
          <button
            onClick={() => setMobileOpen(false)}
            className="text-xs text-[var(--muted)] md:hidden"
          >
            Close
          </button>
        </div>

        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="mb-4 flex min-h-[40px] items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-semibold shadow-sm"
        >
          + New Playlist
        </Link>

        <div className="mb-1 px-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
          Your Roadmaps
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto">
          {roadmaps.map((rec) => {
            const active = location.pathname === `/roadmap/${rec.roadmap.id}`
            const sched = computeSchedule(rec.roadmap, rec.progress, rec.settings, todayIso)
            return (
              <Link
                key={rec.roadmap.id}
                to={`/roadmap/${rec.roadmap.id}`}
                onClick={() => setMobileOpen(false)}
                className={`block rounded-lg px-2.5 py-2 text-xs ${
                  active
                    ? 'bg-[var(--surface)] font-semibold shadow-sm'
                    : 'text-[var(--muted)] hover:bg-[var(--surface)]/60'
                }`}
              >
                <div className="truncate text-[var(--ink)]">{rec.roadmap.title}</div>
                <div className="mt-0.5 flex justify-between text-[11px]">
                  <span>{rec.roadmap.items.length} videos</span>
                  <span>{sched.completionPercentage}%</span>
                </div>
              </Link>
            )
          })}
        </nav>

        <Link
          to="/settings"
          onClick={() => setMobileOpen(false)}
          className="mt-3 flex min-h-[40px] items-center rounded-lg px-2.5 text-xs font-medium text-[var(--muted)] hover:bg-[var(--surface)]"
        >
          Settings &amp; Backup
        </Link>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-[var(--border)] bg-[var(--surface)] px-4 py-2 md:hidden">
          <button
            onClick={() => setMobileOpen(true)}
            className="min-h-[40px] rounded-lg border border-[var(--border)] px-3 text-xs font-semibold"
          >
            Menu
          </button>
          <span className="text-sm font-bold">Playlist Roadmap</span>
        </header>
        <main className="flex-1 p-4 sm:p-8">{children}</main>
      </div>
    </div>
  )
}
