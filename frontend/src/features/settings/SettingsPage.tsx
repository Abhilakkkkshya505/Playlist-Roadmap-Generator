import { useEffect, useState, type ChangeEvent, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Show, SignInButton, SignOutButton, UserButton, useClerk, useUser } from '@clerk/react'
import { useAppStore } from '../../app/store'
import { useSeoMeta } from '../../app/useSeoMeta'
import { STORAGE_SCHEMA_VERSION } from '../../storage/repository'
import type { ThemeMode } from '../../storage/preferences'

const hasClerk = Boolean(import.meta.env.VITE_CLERK_PUBLISHABLE_KEY)

type SettingsTabId = 'account' | 'appearance' | 'data'

const TABS: Array<{ id: SettingsTabId; label: string; icon: ReactNode; keywords: string }> = [
  {
    id: 'account',
    label: 'Account',
    icon: (
      <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <circle cx="10" cy="6.5" r="3" />
        <path d="M4 16.5c0-3 2.7-4.5 6-4.5s6 1.5 6 4.5" strokeLinecap="round" />
      </svg>
    ),
    keywords: 'profile sign in sign out clerk delete guest local storage',
  },
  {
    id: 'appearance',
    label: 'Appearance',
    icon: (
      <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <circle cx="10" cy="10" r="6.5" />
        <circle cx="7.5" cy="8.5" r="1" fill="currentColor" />
        <circle cx="12.5" cy="8.5" r="1" fill="currentColor" />
        <circle cx="10" cy="13" r="1" fill="currentColor" />
      </svg>
    ),
    keywords: 'theme light dark system',
  },
  {
    id: 'data',
    label: 'Data',
    icon: (
      <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <ellipse cx="10" cy="5.5" rx="5.5" ry="2.5" />
        <path d="M4.5 5.5v9c0 1.4 2.5 2.5 5.5 2.5s5.5-1.1 5.5-2.5v-9" />
        <path d="M4.5 10c0 1.4 2.5 2.5 5.5 2.5s5.5-1.1 5.5-2.5" />
      </svg>
    ),
    keywords: 'backup export import json delete all',
  },
]

function AccountSection() {
  const { isSignedIn, user } = useUser()
  const clerk = useClerk()
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [statusMsg, setStatusMsg] = useState<string | null>(null)

  async function handleDeleteAccount() {
    if (!user) return
    try {
      await user.delete()
      setStatusMsg('Your Clerk account has been deleted.')
      setConfirmDelete(false)
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Could not delete account.')
    }
  }

  return (
    <div className="space-y-4">
      <div className="glass-panel rounded-2xl p-5">
        <div className="flex items-start gap-3">
          <span className="text-lg" aria-hidden="true">👤</span>
          <div className="min-w-0 flex-1 space-y-1">
            <h2 className="text-sm font-bold">Profile &amp; Sign-in</h2>
            <p className="text-xs text-[var(--muted)]">
              Sign in is optional. All roadmap progress is stored locally on this device in your browser (IndexedDB).
            </p>
          </div>
        </div>

        <div className="mt-4">
          <Show when="signed-out">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--glass-border)] bg-[var(--surface)] p-4">
              <div>
                <div className="text-xs font-semibold">Using as Guest</div>
                <p className="text-xs text-[var(--muted)]">
                  Full core features work without an account. Progress stays on this browser only.
                </p>
              </div>
              <SignInButton mode="modal">
                <button className="min-h-[40px] rounded-xl bg-[var(--accent)] px-4 text-xs font-semibold text-white">
                  Sign in
                </button>
              </SignInButton>
            </div>
          </Show>

          <Show when="signed-in">
            <div className="space-y-3 rounded-xl border border-[var(--glass-border)] bg-[var(--surface)] p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <UserButton />
                  <div>
                    <div className="text-xs font-semibold">{user?.fullName || user?.username || 'Signed-in user'}</div>
                    <div className="text-xs text-[var(--muted)]">{user?.primaryEmailAddress?.emailAddress}</div>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => clerk.openUserProfile()}
                    className="min-h-[36px] rounded-lg border border-[var(--border)] px-3 text-xs font-semibold hover:border-[var(--accent)]"
                  >
                    Manage account
                  </button>
                  <SignOutButton>
                    <button
                      type="button"
                      className="min-h-[36px] rounded-lg border border-[var(--border)] px-3 text-xs font-semibold hover:border-[var(--accent)]"
                    >
                      Sign out
                    </button>
                  </SignOutButton>
                </div>
              </div>

              <div className="border-t border-[var(--border)] pt-3">
                {!confirmDelete ? (
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(true)}
                    className="text-xs font-semibold text-red-600 hover:underline dark:text-red-400"
                  >
                    Delete Clerk account
                  </button>
                ) : (
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="text-red-600 dark:text-red-400">Delete your account permanently?</span>
                    <button
                      type="button"
                      onClick={() => void handleDeleteAccount()}
                      className="rounded-lg bg-red-600 px-3 py-1.5 font-semibold text-white"
                    >
                      Confirm delete
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className="rounded-lg border border-[var(--border)] px-3 py-1.5 font-semibold"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </div>
          </Show>
        </div>

        {!isSignedIn && statusMsg && <p className="mt-2 text-xs text-[var(--muted)]">{statusMsg}</p>}
        {isSignedIn && statusMsg && <p className="mt-2 text-xs text-[var(--muted)]">{statusMsg}</p>}
      </div>

      <div className="glass-panel rounded-2xl p-5">
        <div className="flex items-start gap-3">
          <span className="text-lg" aria-hidden="true">💽</span>
          <div className="space-y-1">
            <h2 className="text-sm font-bold">Local-Only Progress</h2>
            <p className="text-xs text-[var(--muted)]">
              Signing in does not delete or overwrite your local roadmaps. Cloud sync is not enabled yet, so export a JSON backup in the Data tab before switching devices.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

function GuestOnlyAccountSection() {
  return (
    <div className="glass-panel rounded-2xl p-5">
      <div className="flex items-start gap-3">
        <span className="text-lg" aria-hidden="true">👤</span>
        <div className="space-y-1">
          <h2 className="text-sm font-bold">Guest Mode</h2>
          <p className="text-xs text-[var(--muted)]">
            Authentication is not configured in this environment. All roadmaps and progress are stored locally on this device in your browser (IndexedDB).
          </p>
        </div>
      </div>
    </div>
  )
}

export function SettingsPage() {
  useSeoMeta({
    title: 'Settings — Playlist Roadmap Generator',
    description: 'Manage your account, appearance, and local backup data.',
    noIndex: true,
  })
  const { theme, setTheme, roadmaps, importBackup, deleteRoadmap } = useAppStore()
  const location = useLocation()
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [msg, setMsg] = useState<string | null>(null)
  const [savedNotice, setSavedNotice] = useState(false)

  const hashTab = location.hash.replace('#', '') as SettingsTabId
  const activeTab: SettingsTabId = TABS.some((t) => t.id === hashTab) ? hashTab : 'account'

  useEffect(() => {
    if (!location.hash) {
      navigate('#account', { replace: true })
    }
  }, [location.hash, navigate])

  function flashSaved() {
    setSavedNotice(true)
    window.setTimeout(() => setSavedNotice(false), 1800)
  }

  function handleExport() {
    const payload = {
      schemaVersion: STORAGE_SCHEMA_VERSION,
      exportedAt: new Date().toISOString(),
      roadmaps,
    }
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `playlist-roadmaps-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    flashSaved()
  }

  async function handleImport(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const text = await file.text()
      const count = await importBackup(JSON.parse(text))
      setMsg(`Imported ${count} roadmap(s).`)
      flashSaved()
    } catch (err) {
      setMsg(err instanceof Error ? err.message : 'Invalid backup file.')
    }
  }

  async function handleClearAll() {
    if (!window.confirm('Delete all saved roadmaps and progress? This cannot be undone.')) return
    for (const r of roadmaps) {
      await deleteRoadmap(r.roadmap.id)
    }
    setMsg('All local data deleted.')
    flashSaved()
  }

  const q = search.trim().toLowerCase()
  const visibleTabs = q
    ? TABS.filter((t) => t.label.toLowerCase().includes(q) || t.keywords.includes(q))
    : TABS

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-16">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl">Settings</h1>
          <p className="text-xs text-[var(--muted)]">Changes save instantly on this device.</p>
        </div>
        <div className="flex items-center gap-3">
          {savedNotice && (
            <span role="status" className="rounded-lg bg-emerald-500/15 px-2.5 py-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              Saved
            </span>
          )}
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search settings..."
            aria-label="Search settings"
            className="min-h-[38px] rounded-lg border border-[var(--glass-border)] bg-[var(--surface)] px-3 text-xs outline-none focus:border-[var(--accent)]"
          />
        </div>
      </div>

      <div className="flex flex-col gap-6 md:flex-row">
        <nav aria-label="Settings sections" className="flex gap-1.5 overflow-x-auto pb-1 md:w-52 md:shrink-0 md:flex-col md:overflow-visible">
          {visibleTabs.map((tab) => {
            const isActive = tab.id === activeTab
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => navigate(`#${tab.id}`)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex min-h-[40px] shrink-0 items-center gap-2 rounded-xl px-3 text-left text-xs font-semibold transition ${
                  isActive
                    ? 'bg-[var(--accent)] text-white shadow-sm'
                    : 'glass-panel text-[var(--muted)] hover:text-[var(--ink)]'
                }`}
              >
                <span aria-hidden="true">{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            )
          })}
        </nav>

        <div className="min-w-0 flex-1 space-y-4">
          {activeTab === 'account' && (hasClerk ? <AccountSection /> : <GuestOnlyAccountSection />)}

          {activeTab === 'appearance' && (
            <section className="glass-panel space-y-3 rounded-2xl p-5">
              <div>
                <h2 className="text-sm font-bold">Theme</h2>
                <p className="text-xs text-[var(--muted)]">Choose between system, light, or dark appearance.</p>
              </div>
              <div className="flex gap-2">
                {(['system', 'light', 'dark'] as ThemeMode[]).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => {
                      setTheme(t)
                      flashSaved()
                    }}
                    className={`min-h-[40px] rounded-lg border px-4 text-xs font-semibold capitalize ${
                      theme === t
                        ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                        : 'border-[var(--border)] text-[var(--muted)]'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </section>
          )}

          {activeTab === 'data' && (
            <>
              <section className="glass-panel space-y-3 rounded-2xl p-5">
                <div>
                  <h2 className="text-sm font-bold">Backup &amp; Restore</h2>
                  <p className="text-xs text-[var(--muted)]">Export or import all saved roadmaps as JSON.</p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={handleExport}
                    className="min-h-[40px] rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 text-xs font-semibold"
                  >
                    Export JSON Backup
                  </button>
                  <label className="inline-flex min-h-[40px] cursor-pointer items-center rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 text-xs font-semibold">
                    Import JSON Backup
                    <input type="file" accept="application/json" onChange={handleImport} className="hidden" />
                  </label>
                </div>
                {msg && <p className="text-xs text-[var(--muted)]">{msg}</p>}
              </section>

              <section className="glass-panel space-y-2 rounded-2xl border-red-500/30 p-5">
                <h2 className="text-sm font-bold text-red-600 dark:text-red-400">Danger Zone</h2>
                <p className="text-xs text-[var(--muted)]">Remove all locally stored roadmaps and progress.</p>
                <button
                  type="button"
                  onClick={() => void handleClearAll()}
                  className="min-h-[40px] rounded-lg bg-red-600 px-4 text-xs font-semibold text-white"
                >
                  Delete All Data
                </button>
              </section>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
