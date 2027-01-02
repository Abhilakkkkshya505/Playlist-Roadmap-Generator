import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useSeoMeta } from '../../app/useSeoMeta'
import { trackEvent } from '../../app/analytics'

const CREATOR_FAQS = [
  {
    q: 'Is Playlist Roadmap Creator free?',
    a: 'Yes, it is free to use and open source under the MIT license.',
  },
  {
    q: 'Do I need an account?',
    a: 'No. You can import a playlist, generate a roadmap, track progress, and export your schedule without signing in.',
  },
  {
    q: 'Where is my progress stored?',
    a: 'All roadmaps, watched checkboxes, practice tasks, and settings are stored locally in your browser (IndexedDB). You can export a JSON backup anytime.',
  },
  {
    q: 'Which YouTube links work?',
    a: 'Public and unlisted YouTube playlists up to 300 videos work. Private, deleted, live-without-duration videos, and auto-generated YouTube Mixes (RD...) are excluded.',
  },
  {
    q: 'How long does generation take?',
    a: 'Popular playlists cached in Supabase load almost instantly. Fresh uncached playlists typically take 20–60 seconds depending on playlist size and AI provider response time.',
  },
  {
    q: 'Is this affiliated with YouTube?',
    a: 'No. Playlist Roadmap Creator is an independent tool and is not affiliated with, endorsed by, or sponsored by YouTube or Google.',
  },
]

const JSON_LD = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebApplication',
      name: 'Playlist Roadmap Creator',
      url: 'https://playlist-roadmap-generator.vercel.app/playlist-roadmap-creator',
      applicationCategory: 'EducationalApplication',
      operatingSystem: 'Web',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://playlist-roadmap-generator.vercel.app/' },
        {
          '@type': 'ListItem',
          position: 2,
          name: 'Playlist Roadmap Creator',
          item: 'https://playlist-roadmap-generator.vercel.app/playlist-roadmap-creator',
        },
      ],
    },
    {
      '@type': 'FAQPage',
      mainEntity: CREATOR_FAQS.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    },
  ],
}

export function PlaylistRoadmapCreatorPage() {
  const navigate = useNavigate()
  const [url, setUrl] = useState('')

  useSeoMeta({
    title: 'Playlist Roadmap Creator: Turn YouTube Playlists into Study Plans',
    description:
      'Turn any YouTube learning playlist into a structured study plan with phases, practice tasks, and a daily schedule—free for students and self-learners, no account required.',
    canonicalPath: '/playlist-roadmap-creator',
  })

  function submitUrl(targetUrl: string) {
    const trimmed = targetUrl.trim()
    trackEvent('url_submitted', { source_page: '/playlist-roadmap-creator' })
    navigate(trimmed ? `/app?url=${encodeURIComponent(trimmed)}` : '/app')
  }

  return (
    <div className="min-h-screen">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }} />

      <header className="glass-panel sticky top-0 z-30 border-x-0 border-t-0">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-6">
          <Link to="/" className="flex items-center gap-2 text-sm font-bold tracking-tight">
            <svg viewBox="0 0 28 28" width="28" height="28" aria-hidden="true" className="h-7 w-7 rounded-lg">
              <rect width="28" height="28" rx="7" fill="#0b1223" />
              <path d="M10 8.5v11l9.5-5.5L10 8.5z" fill="#fbbf24" />
            </svg>
            <span>Playlist Roadmap Creator</span>
          </Link>
          <Link to="/app" className="rounded-lg bg-[var(--ink)] px-3.5 py-1.5 text-xs font-semibold text-[var(--bg)]">
            Open App
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-4xl space-y-12 px-4 py-12 sm:px-6">
        <nav aria-label="Breadcrumb" className="text-xs text-[var(--muted)]">
          <Link to="/" className="hover:text-[var(--ink)]">Home</Link>
          <span className="mx-2">›</span>
          <span>Playlist Roadmap Creator</span>
        </nav>

        {/* 1 & 2. Above-the-fold input + two-line explanation */}
        <section className="space-y-5">
          <h1 className="font-display text-4xl leading-tight tracking-tight sm:text-5xl">
            Playlist Roadmap Creator
          </h1>
          <p className="max-w-2xl text-sm text-[var(--muted)] sm:text-base">
            Built for YouTube <strong>learning playlists</strong> (not music): paste a course link to get topic phases,
            practice tasks, and a day-by-day study schedule that adapts to your hours and playback speed.
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              submitUrl(url)
            }}
            className="flex max-w-xl flex-col gap-2 sm:flex-row"
          >
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="Paste any YouTube learning playlist URL..."
              aria-label="YouTube playlist URL"
              className="min-h-[44px] flex-1 rounded-xl border border-[var(--glass-border)] bg-[var(--surface)] px-4 text-sm outline-none focus:border-[var(--accent)]"
            />
            <button
              type="submit"
              className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[var(--ink)] px-6 text-sm font-semibold text-[var(--bg)] shadow-sm transition hover:opacity-90"
            >
              Create Roadmap Free
            </button>
          </form>
          <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--muted)]">
            <span>Try a sample course:</span>
            <button type="button" onClick={() => submitUrl('https://www.youtube.com/playlist?list=PLZPZq0r_RZOOxqHgOzPyCzIl4AJjXbCYt')} className="rounded-lg border border-[var(--glass-border)] px-2.5 py-1 text-[var(--ink)] hover:border-[var(--accent)]">HTML &amp; CSS</button>
            <button type="button" onClick={() => submitUrl('https://www.youtube.com/playlist?list=PLsyeobzWxl7poL9JTVyndKe62ieoN-MZ3')} className="rounded-lg border border-[var(--glass-border)] px-2.5 py-1 text-[var(--ink)] hover:border-[var(--accent)]">Python</button>
            <button type="button" onClick={() => submitUrl('https://www.youtube.com/playlist?list=PLfqMhTWNBTe137I_EPQd34TsgV6IO55pt')} className="rounded-lg border border-[var(--glass-border)] px-2.5 py-1 text-[var(--ink)] hover:border-[var(--accent)]">C++ DSA</button>
          </div>
        </section>

        {/* 3. Preview summary */}
        <section className="glass-panel rounded-2xl p-6">
          <div className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">What you get</div>
          <div className="mt-3 grid gap-3 sm:grid-cols-3 text-xs">
            <div className="rounded-xl border border-[var(--glass-border)] p-4">
              <div className="font-bold">Phase 1 · Foundations</div>
              <p className="mt-1 text-[var(--muted)]">Videos grouped logically with concise takeaways.</p>
            </div>
            <div className="rounded-xl border border-[var(--glass-border)] p-4">
              <div className="font-bold">Practice Assignments</div>
              <p className="mt-1 text-[var(--muted)]">Build, Debug, Predict Output, and Explain tasks with steps.</p>
            </div>
            <div className="rounded-xl border border-[var(--glass-border)] p-4">
              <div className="font-bold">Live Day-by-Day Plan</div>
              <p className="mt-1 text-[var(--muted)]">Finish-date solver, video splitting, and .ics calendar export.</p>
            </div>
          </div>
        </section>

        {/* 4. How it works */}
        <section className="space-y-4">
          <h2 className="font-display text-2xl">How It Works in 3 Steps</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="glass-panel rounded-xl p-5">
              <h3 className="text-sm font-bold">1. Paste your playlist</h3>
              <p className="mt-1 text-xs text-[var(--muted)]">Drop any public or unlisted YouTube playlist link (up to 300 videos).</p>
            </div>
            <div className="glass-panel rounded-xl p-5">
              <h3 className="text-sm font-bold">2. Generate phases &amp; tasks</h3>
              <p className="mt-1 text-xs text-[var(--muted)]">AI organizes the videos into phases and creates practice tasks per video.</p>
            </div>
            <div className="glass-panel rounded-xl p-5">
              <h3 className="text-sm font-bold">3. Schedule &amp; finish</h3>
              <p className="mt-1 text-xs text-[var(--muted)]">Choose your daily hours and speed (1x–2x), track progress locally, or export `.ics`.</p>
            </div>
          </div>
        </section>

        {/* 5. Worked example */}
        <section className="glass-panel space-y-3 rounded-2xl p-6">
          <h2 className="font-display text-2xl">Worked Example: 12-Hour Web Dev Playlist</h2>
          <p className="text-sm text-[var(--muted)]">
            Suppose a beginner HTML &amp; CSS playlist has <strong>37 videos totaling 12 hours</strong>. At{' '}
            <strong>1.25× playback speed</strong>, watch time drops to <strong>9h 36m</strong>. Adding ~15 min of
            practice per session and studying <strong>1.5 hours/day</strong> gives a realistic{' '}
            <strong>~10-day finish date</strong>—automatically splitting any long lecture that exceeds your daily budget.
          </p>
        </section>

        {/* 6 & 7. Features + Who it's for */}
        <section className="grid gap-6 sm:grid-cols-2">
          <div className="glass-panel rounded-2xl p-6 space-y-2">
            <h2 className="font-display text-xl">Core Features</h2>
            <ul className="list-disc space-y-1.5 pl-5 text-xs text-[var(--muted)]">
              <li>Logical topic phases with one-line takeaways</li>
              <li>Practice assignments with goals, steps, hints, and official docs</li>
              <li>Live daily schedule with playback-speed math (1x–2x)</li>
              <li>Finish-in-days solver &amp; skip/replan support</li>
              <li>Local-first IndexedDB progress, JSON backup, CSV &amp; `.ics` export</li>
            </ul>
          </div>
          <div className="glass-panel rounded-2xl p-6 space-y-2">
            <h2 className="font-display text-xl">Who It&apos;s For</h2>
            <ul className="list-disc space-y-1.5 pl-5 text-xs text-[var(--muted)]">
              <li><strong>CS &amp; college students</strong> finishing 100-video DSA playlists before placements</li>
              <li><strong>Self-taught developers</strong> escaping tutorial hell with hands-on tasks</li>
              <li><strong>Exam preppers</strong> turning lecture series into deadline-driven schedules</li>
              <li><strong>Busy professionals</strong> learning 45–60 min/day without losing momentum</li>
            </ul>
          </div>
        </section>

        {/* 8. Honest comparison */}
        <section className="space-y-3">
          <h2 className="font-display text-2xl">Plain Playlist vs Spreadsheet vs Playlist Roadmap Creator</h2>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--glass-border)]">
                  <th className="py-2 pr-4 font-bold">Capability</th>
                  <th className="py-2 pr-4 font-bold">Plain YouTube</th>
                  <th className="py-2 pr-4 font-bold">Spreadsheet / Notion</th>
                  <th className="py-2 font-bold">Playlist Roadmap Creator</th>
                </tr>
              </thead>
              <tbody className="text-[var(--muted)]">
                <tr className="border-b border-[var(--glass-border)]">
                  <td className="py-2 pr-4">Auto-extracts titles &amp; durations</td>
                  <td className="py-2 pr-4">No</td>
                  <td className="py-2 pr-4">Manual copy-paste</td>
                  <td className="py-2 font-semibold text-[var(--ink)]">Yes</td>
                </tr>
                <tr className="border-b border-[var(--glass-border)]">
                  <td className="py-2 pr-4">Splits long lectures across days</td>
                  <td className="py-2 pr-4">No</td>
                  <td className="py-2 pr-4">Manual math</td>
                  <td className="py-2 font-semibold text-[var(--ink)]">Automatic</td>
                </tr>
                <tr className="border-b border-[var(--glass-border)]">
                  <td className="py-2 pr-4">Practice tasks per video</td>
                  <td className="py-2 pr-4">No</td>
                  <td className="py-2 pr-4">Manual</td>
                  <td className="py-2 font-semibold text-[var(--ink)]">AI-generated</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4">Google Calendar (.ics) export</td>
                  <td className="py-2 pr-4">No</td>
                  <td className="py-2 pr-4">Requires setup</td>
                  <td className="py-2 font-semibold text-[var(--ink)]">Built-in</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* 9. Limitations */}
        <section className="glass-panel space-y-2 rounded-2xl p-6">
          <h2 className="font-display text-xl">Honest Limitations</h2>
          <ul className="list-disc space-y-1 pl-5 text-xs text-[var(--muted)]">
            <li>Private, deleted, live-without-duration videos, and YouTube Mixes (`RD...`) are not supported.</li>
            <li>On cloud servers, YouTube sometimes blocks transcript fetching; when unavailable, tasks are generated from video titles.</li>
            <li>Progress is stored locally in your browser (cloud sync is not active yet).</li>
            <li>AI takeaways and tasks can occasionally be imprecise and should be treated as study guidance.</li>
          </ul>
        </section>

        {/* 10. FAQs */}
        <section className="space-y-4">
          <h2 className="font-display text-2xl">Frequently Asked Questions</h2>
          <div className="space-y-3">
            {CREATOR_FAQS.map((f) => (
              <div key={f.q} className="glass-panel rounded-xl p-5">
                <h3 className="text-sm font-bold">{f.q}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--muted)]">{f.a}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 11. CTA */}
        <section className="glass-panel flex flex-col items-center gap-3 rounded-2xl p-8 text-center">
          <h2 className="font-display text-2xl">Ready to finish your next YouTube course?</h2>
          <Link to="/app" className="inline-flex min-h-[44px] items-center rounded-xl bg-[var(--ink)] px-6 text-sm font-semibold text-[var(--bg)]">
            Create Your Free Roadmap →
          </Link>
        </section>
      </main>

      <footer className="border-t border-[var(--glass-border)] py-8 text-center text-xs text-[var(--muted)]">
        <div className="flex flex-wrap justify-center gap-6">
          <Link to="/" className="hover:text-[var(--ink)]">Home</Link>
          <Link to="/guides" className="hover:text-[var(--ink)]">Guides</Link>
          <Link to="/about" className="hover:text-[var(--ink)]">About</Link>
          <Link to="/faq" className="hover:text-[var(--ink)]">FAQ</Link>
          <Link to="/privacy" className="hover:text-[var(--ink)]">Privacy</Link>
          <Link to="/terms" className="hover:text-[var(--ink)]">Terms</Link>
        </div>
        <p className="mt-3 text-[11px]">Not affiliated with YouTube or Google.</p>
      </footer>
    </div>
  )
}
