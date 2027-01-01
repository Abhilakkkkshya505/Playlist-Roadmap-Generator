import { Link } from 'react-router-dom'
import { useSeoMeta } from '../../app/useSeoMeta'

export function AboutPage() {
  useSeoMeta({
    title: 'About — Playlist Roadmap Generator',
    description: 'About Playlist Roadmap Generator, its open-source architecture, local-first privacy model, and creator Abhilakshya Kumar.',
    canonicalPath: '/about',
  })

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-12 text-xs leading-relaxed sm:text-sm">
      <Link to="/" className="font-semibold text-[var(--accent)] hover:underline">
        ← Back to Home
      </Link>

      <header className="space-y-2">
        <h1 className="font-display text-4xl sm:text-5xl">About Playlist Roadmap Generator</h1>
        <p className="text-xs text-[var(--muted)]">
          Built by Abhilakshya Kumar · Open Source (MIT) · Faridabad, Haryana, India
        </p>
      </header>

      <div className="glass-panel space-y-5 rounded-2xl p-6 sm:p-8">
        <section className="space-y-2">
          <h2 className="text-base font-bold">Why We Built This</h2>
          <p className="text-[var(--muted)]">
            YouTube hosts thousands of full-length programming, computer science, and exam-prep courses for free—but watching a 50-video playlist without a syllabus, daily pacing, or hands-on practice leads to tutorial hell. Playlist Roadmap Generator turns any public or unlisted YouTube playlist into a structured study plan with topic phases, practical assignments, and an adaptive day-by-day schedule.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold">How It Works</h2>
          <ul className="list-disc space-y-1 pl-5 text-[var(--muted)]">
            <li>Extracts playlist metadata (titles and durations) without requiring a Google account.</li>
            <li>Groups videos into logical phases and generates transcript-grounded practice assignments.</li>
            <li>Schedules videos and practice time into your daily hour budget at your chosen playback speed, with calendar (.ics) and CSV export.</li>
            <li>Stores all progress locally in your browser (IndexedDB) so you stay in control of your data.</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold">Open Source &amp; Contact</h2>
          <p className="text-[var(--muted)]">
            The source code is MIT-licensed on{' '}
            <a
              href="https://github.com/Abhilakkkkshya505/Playlist-Roadmap-Generator"
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-[var(--accent)] hover:underline"
            >
              GitHub
            </a>
            . Questions, bug reports, or feedback can be sent to{' '}
            <a href="mailto:itsabhilakshya@gmail.com" className="font-semibold text-[var(--accent)] hover:underline">
              itsabhilakshya@gmail.com
            </a>
            .
          </p>
        </section>
      </div>
    </div>
  )
}
