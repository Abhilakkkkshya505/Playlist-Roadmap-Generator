import { useState, type ChangeEvent } from 'react'
import { useAppStore, type ThemeMode } from '../../app/store'
import { STORAGE_SCHEMA_VERSION } from '../../storage/repository'

export function SettingsPage() {
  const { theme, setTheme, roadmaps, importBackup, deleteRoadmap } = useAppStore()
  const [msg, setMsg] = useState<string | null>(null)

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
  }

  async function handleImport(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const text = await file.text()
      const count = await importBackup(JSON.parse(text))
      setMsg(`Imported ${count} roadmap(s).`)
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
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6 py-8">
      <h1 className="text-2xl font-bold">Settings</h1>

      <section className="space-y-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
        <h2 className="text-sm font-semibold">Theme</h2>
        <div className="flex gap-2">
          {(['system', 'light', 'dark'] as ThemeMode[]).map((t) => (
            <button
              key={t}
              onClick={() => setTheme(t)}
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

      <section className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
        <h2 className="text-sm font-semibold">Backup &amp; Restore</h2>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={handleExport}
            className="min-h-[40px] rounded-lg border border-[var(--border)] px-4 text-xs font-semibold"
          >
            Export JSON Backup
          </button>
          <label className="inline-flex min-h-[40px] cursor-pointer items-center rounded-lg border border-[var(--border)] px-4 text-xs font-semibold">
            Import JSON Backup
            <input type="file" accept="application/json" onChange={handleImport} className="hidden" />
          </label>
        </div>
        {msg && <p className="text-xs text-[var(--muted)]">{msg}</p>}
      </section>

      <section className="space-y-2 rounded-xl border border-red-500/30 bg-[var(--surface)] p-5">
        <h2 className="text-sm font-semibold text-red-600 dark:text-red-400">Danger Zone</h2>
        <button
          onClick={handleClearAll}
          className="min-h-[40px] rounded-lg bg-red-600 px-4 text-xs font-semibold text-white"
        >
          Delete All Data
        </button>
      </section>
    </div>
  )
}
