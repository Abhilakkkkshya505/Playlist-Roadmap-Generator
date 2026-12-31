import { useEffect, useState, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { SignInButton, SignedIn, SignedOut, UserButton } from '@clerk/clerk-react'
import { useAppStore } from './store'
import { computeSchedule } from '../domain/scheduler'

const hasClerk = Boolean(import.meta.env.VITE_CLERK_PUBLISHABLE_KEY)

export function Layout({ children }: { children: ReactNode }) {
  const { roadmaps, loadAll, theme, setTheme } = useAppStore()
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()
  const todayIso = new Date().toISOString().slice(0, 10)
  const isDark =
    theme === 'dark' ||
    (theme === 'system' && typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches)

  useEffect(() => {
    void loadAll()
  }, [loadAll])

  return (
    <div className="flex min-h-screen">
      <aside
        className={`${
          mobileOpen ? 'fixed inset-y-0 left-0 z-40 flex' : 'hidden'
        } w-64 shrink-0 flex-col border-r border-[var(--border)] bg-[var(--sidebar-bg)] p-3 md:sticky md:top-0 md:flex md:h-screen`}
      >
        <div className="mb-3 flex items-center justify-between px-2">
          <Link to="/" className="flex items-center gap-2 text-sm font-bold tracking-tight">
            <img src="/favicon.jpg" alt="Playlist Roadmap" className="h-6 w-6 rounded-md object-cover" />
            <span>Playlist Roadmap</span>
          </Link>
          <button
            onClick={() => setMobileOpen(false)}
            className="text-xs text-[var(--muted)] md:hidden"
          >
            Close
          </button>
        </div>

        <Link
          to="/app"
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

        {hasClerk && (
          <div className="mt-2 border-t border-[var(--border)] pt-2">
            <SignedOut>
              <SignInButton mode="modal">
                <button className="flex min-h-[40px] w-full items-center justify-center rounded-lg bg-[var(--accent)] px-3 text-xs font-semibold text-white">
                  Sign in
                </button>
              </SignInButton>
            </SignedOut>
            <SignedIn>
              <div className="flex items-center gap-2 px-2 py-1">
                <UserButton />
                <span className="text-xs font-medium">Account</span>
              </div>
            </SignedIn>
          </div>
        )}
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
        <main className="relative flex-1 p-4 sm:p-8">
          <div className="mb-4 flex justify-end">
            <button
              type="button"
              onClick={() => setTheme(isDark ? 'light' : 'dark')}
              className="min-h-[36px] rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-semibold shadow-sm hover:border-[var(--accent)]"
            >
              {isDark ? '☀ Light' : '☾ Dark'}
            </button>
          </div>
          {children}
        </main>
      </div>
    </div>
  )
}
