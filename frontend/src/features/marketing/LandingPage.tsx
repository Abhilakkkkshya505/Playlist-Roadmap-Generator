import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { SignInButton, Show, UserButton } from '@clerk/react'
import { useAppStore } from '../../app/store'
import Textmorph from '../../components/originkit/ui/textmorph'

const hasClerk = Boolean(import.meta.env.VITE_CLERK_PUBLISHABLE_KEY)

export const FAQ_ITEMS = [
  {
    q: 'What does Playlist Roadmap Generator do?',
    a: 'It extracts a YouTube playlist’s video titles and durations, groups them into topic phases, generates a one-line takeaway and practice task per video, and builds a live day-by-day and calendar study schedule.',
  },
  {
    q: 'Is it free? Do I need an account?',
    a: 'Yes, it is free to use. No account is required—guests get full core features with local browser storage (IndexedDB).',
  },
  {
    q: 'Where is my progress stored?',
    a: 'All roadmaps, watched checkboxes, practice tasks, and settings are stored locally in your browser (IndexedDB). Signing in does not delete local progress, and cloud sync is not active yet.',
  },
  {
    q: 'How is the schedule calculated?',
    a: 'The scheduler packs non-skipped videos and practice tasks into your daily hour budget at your chosen playback speed. Long videos split across days automatically.',
  },
  {
    q: 'Can the AI be wrong?',
    a: 'Yes. Takeaways and practice tasks are AI-generated from video titles and durations only, so they may occasionally be imprecise. You can edit practice minutes or skip any item.',
  },
  {
    q: 'Which playlists work?',
    a: 'Public and unlisted YouTube playlists work. Private, deleted, or live-without-duration videos are excluded, and auto-generated YouTube Mixes (RD...) are not supported.',
  },
  {
    q: 'How do I delete my data?',
    a: 'Open Settings & Backup in the sidebar and click Delete All Data to clear all local roadmaps and progress.',
  },
  {
    q: 'Is this affiliated with YouTube?',
    a: 'No. This is an independent tool and is not affiliated with, endorsed by, or sponsored by YouTube or Google.',
  },
]

export function LandingPage() {
  const { theme, setTheme } = useAppStore()
  const isDark =
    theme === 'dark' ||
    (theme === 'system' && typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches)

  const [rating, setRating] = useState(5)
  const [message, setMessage] = useState('')
  const [email, setEmail] = useState('')
  const [website, setWebsite] = useState('')
  const [fbStatus, setFbStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')

  async function handleFeedback(e: FormEvent) {
    e.preventDefault()
    if (message.trim().length < 3) return
    setFbStatus('sending')
    try {
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rating, message, email: email || null, website }),
      })
      if (!res.ok) throw new Error('Failed')
      setFbStatus('sent')
      setMessage('')
      setEmail('')
    } catch {
      setFbStatus('error')
    }
  }

  return (
    <div className="min-h-screen">
      {/* Sticky Glass Top Bar */}
      <header className="glass-panel sticky top-0 z-30 border-x-0 border-t-0">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <Link to="/" className="flex items-center gap-2 text-sm font-bold tracking-tight">
            <img src="/favicon.jpg" alt="Playlist Roadmap" className="h-7 w-7 rounded-lg object-cover" />
            <span>Playlist Roadmap</span>
          </Link>
          <nav className="hidden items-center gap-6 text-xs font-medium text-[var(--muted)] sm:flex">
            <a href="#how-it-works" className="hover:text-[var(--ink)]">How it works</a>
            <a href="#faq" className="hover:text-[var(--ink)]">FAQ</a>
            <Link to="/app" className="hover:text-[var(--ink)]">Open App</Link>
          </nav>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTheme(isDark ? 'light' : 'dark')}
              className="min-h-[36px] rounded-lg border border-[var(--glass-border)] bg-[var(--glass)] px-3 text-xs font-semibold"
            >
              {isDark ? '☀ Light' : '☾ Dark'}
            </button>
            {hasClerk && (
              <>
                <Show when="signed-out">
                  <SignInButton mode="modal">
                    <button className="min-h-[36px] rounded-lg bg-[var(--accent)] px-3 text-xs font-semibold text-white">
                      Sign in
                    </button>
                  </SignInButton>
                </Show>
                <Show when="signed-in">
                  <UserButton />
                </Show>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-20 px-4 py-14 sm:px-6">
        {/* Hero */}
        <section className="space-y-6 text-center">
          <h1 className="font-display text-5xl leading-tight tracking-tight sm:text-6xl">
            Finish the{' '}
            <span className="inline-block rounded-lg bg-amber-300/80 px-2 text-slate-950">
              <Textmorph
                words="YouTube courses, DSA playlists, lecture series"
                color="#0f172a"
                font={{ fontSize: 'inherit', fontWeight: 400 }}
              />
            </span>{' '}
            you start.
          </h1>
          <p className="mx-auto max-w-xl text-sm text-[var(--muted)] sm:text-base">
            Paste any YouTube playlist link and get topic phases, practice tasks, and a live day-by-day schedule that adapts when life gets busy.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              to="/app"
              className="inline-flex min-h-[44px] items-center rounded-xl bg-[var(--ink)] px-6 text-sm font-semibold text-[var(--bg)] shadow-sm transition hover:opacity-90"
            >
              Get started
            </Link>
            <a
              href="#how-it-works"
              className="glass-panel inline-flex min-h-[44px] items-center rounded-xl px-5 text-sm font-semibold text-[var(--ink)] transition hover:border-[var(--accent)]"
            >
              How it works
            </a>
          </div>

          {/* Live Roadmap Preview */}
          <div className="glass-panel mx-auto mt-8 max-w-3xl rounded-2xl p-5 text-left shadow-lg">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--glass-border)] pb-3">
              <div>
                <div className="text-xs text-[var(--muted)]">Preview · Complete C++ DSA Course</div>
                <div className="font-display text-2xl">Finish in 53 days</div>
              </div>
              <span className="rounded-lg bg-amber-300/80 px-2.5 py-1 text-xs font-bold text-slate-950">
                2h/day · 1.25×
              </span>
            </div>
            <div className="mt-4 grid grid-cols-6 gap-1.5">
              <div className="h-3 rounded bg-[var(--accent)]" />
              <div className="h-3 rounded bg-amber-400" />
              <div className="h-3 rounded bg-[var(--border)]" />
              <div className="h-3 rounded bg-[var(--border)]" />
              <div className="h-3 rounded bg-[var(--border)]" />
              <div className="h-3 rounded bg-[var(--border)]" />
            </div>
          </div>
        </section>

        {/* The Problem */}
        <section className="glass-panel rounded-2xl p-6 sm:p-8">
          <h2 className="font-display text-3xl">Why long playlists go unfinished</h2>
          <p className="mt-2 max-w-2xl text-xs leading-relaxed text-[var(--muted)] sm:text-sm">
            A 140-video playlist gives you zero structure: no topic boundaries, no practice prompts, and no idea how many days are left. Most learners stall around 20% because every session feels like starting over.
          </p>
        </section>

        {/* Problem & How it works */}
        <section id="how-it-works" className="grid gap-4 sm:grid-cols-3">
          {[
            ['1. Paste a playlist', 'Drop any public or unlisted YouTube playlist URL.'],
            ['2. Get structured phases', 'Videos are grouped into topic phases with takeaways and practice tasks.'],
            ['3. Follow your daily plan', 'Adjust hours/day, target days, or speed—the schedule updates in under 50ms.'],
          ].map(([title, desc]) => (
            <div key={title} className="glass-panel rounded-2xl p-5">
              <h2 className="text-sm font-bold">{title}</h2>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--muted)]">{desc}</p>
            </div>
          ))}
        </section>

        {/* Features */}
        <section className="space-y-4">
          <h2 className="font-display text-3xl">Built for real study schedules</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              ['Topic Phases', 'See where you are in the course instead of staring at 140+ flat video titles.'],
              ['Practice Tasks', 'Every video gets a concrete task and editable time estimate.'],
              ['Normal & Calendar Views', 'Switch between day cards and a 7-column calendar grid anytime.'],
              ['Local-First Privacy', 'Progress is saved in your browser’s IndexedDB with one-click JSON backup.'],
            ].map(([title, desc]) => (
              <div key={title} className="glass-panel rounded-2xl p-5">
                <h3 className="text-sm font-bold">{title}</h3>
                <p className="mt-1 text-xs text-[var(--muted)]">{desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Usage examples */}
        <section className="space-y-4">
          <h2 className="font-display text-3xl">Who it’s built for</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              ['DSA & Interview Prep', 'Split 140+ lecture playlists into Arrays, Trees, Graphs, and DP with daily targets.'],
              ['University Exams', 'Plan recorded semester lectures around your exam date using Finish-in-days.'],
              ['Weekend Frameworks', 'Turn a 10-hour React or FastAPI playlist into a 2-day sprint at 1.5× speed.'],
            ].map(([title, desc]) => (
              <div key={title} className="glass-panel rounded-2xl p-5">
                <h3 className="text-sm font-bold">{title}</h3>
                <p className="mt-1 text-xs text-[var(--muted)]">{desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="space-y-4">
          <h2 className="font-display text-3xl">Frequently asked questions</h2>
          <div className="space-y-2">
            {FAQ_ITEMS.map((item) => (
              <details key={item.q} className="glass-panel rounded-xl p-4">
                <summary className="cursor-pointer text-sm font-semibold">{item.q}</summary>
                <p className="mt-2 text-xs leading-relaxed text-[var(--muted)]">{item.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Feedback */}
        <section className="glass-panel rounded-2xl p-6">
          <h2 className="font-display text-3xl">Send feedback</h2>
          <p className="mt-1 text-xs text-[var(--muted)]">Found a bug or have a suggestion? Let us know.</p>
          <form onSubmit={handleFeedback} className="mt-4 space-y-3">
            <div className="flex items-center gap-2 text-xs">
              <span>Rating:</span>
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setRating(n)}
                  className={`h-8 w-8 rounded-lg border text-xs font-bold ${
                    rating === n ? 'border-[var(--accent)] bg-[var(--accent)] text-white' : 'border-[var(--glass-border)]'
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
            <textarea
              required
              minLength={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Your feedback..."
              rows={3}
              className="w-full rounded-xl border border-[var(--glass-border)] bg-[var(--surface)] p-3 text-xs outline-none focus:border-[var(--accent)]"
            />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Optional email (if you'd like a reply)"
              className="w-full rounded-xl border border-[var(--glass-border)] bg-[var(--surface)] px-3 py-2 text-xs outline-none focus:border-[var(--accent)]"
            />
            <input
              type="text"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              className="hidden"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
            />
            <button
              type="submit"
              disabled={fbStatus === 'sending'}
              className="min-h-[40px] rounded-xl bg-[var(--accent)] px-5 text-xs font-semibold text-white disabled:opacity-50"
            >
              {fbStatus === 'sending' ? 'Sending...' : 'Submit feedback'}
            </button>
            {fbStatus === 'sent' && <p className="text-xs text-emerald-500">Thank you! Feedback saved.</p>}
            {fbStatus === 'error' && <p className="text-xs text-red-500">Could not send feedback. Please try again.</p>}
          </form>
        </section>
      </main>

      <footer className="border-t border-[var(--glass-border)] py-8 text-center text-xs text-[var(--muted)]">
        <div className="flex justify-center gap-6">
          <Link to="/faq" className="hover:text-[var(--ink)]">FAQ</Link>
          <Link to="/privacy" className="hover:text-[var(--ink)]">Privacy Policy</Link>
          <Link to="/terms" className="hover:text-[var(--ink)]">Terms</Link>
        </div>
      </footer>
    </div>
  )
}
