import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useSeoMeta } from '../../app/useSeoMeta'
import { trackEvent } from '../../app/analytics'
import type { SeoLandingConfig } from './seoPages'

export function SeoLandingPage({ config }: { config: SeoLandingConfig }) {
  const navigate = useNavigate()
  const [url, setUrl] = useState('')

  useSeoMeta({
    title: config.title,
    description: config.description,
    canonicalPath: config.path,
  })

  useEffect(() => {
    trackEvent('landing_view', { path: config.path })
  }, [config.path])

  return (
    <div className="min-h-screen">
      <header className="glass-panel sticky top-0 z-30 border-x-0 border-t-0">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-6">
          <Link to="/" className="flex items-center gap-2 text-sm font-bold tracking-tight">
            <svg viewBox="0 0 28 28" width="28" height="28" aria-hidden="true" className="h-7 w-7 rounded-lg">
              <rect width="28" height="28" rx="7" fill="#0b1223" />
              <path d="M10 8.5v11l9.5-5.5L10 8.5z" fill="#fbbf24" />
            </svg>
            <span>Playlist Roadmap</span>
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
          <span>{config.breadcrumb}</span>
        </nav>

        <section className="space-y-5">
          <h1 className="font-display text-4xl leading-tight tracking-tight sm:text-5xl">{config.h1}</h1>
          <p className="max-w-2xl text-sm text-[var(--muted)] sm:text-base">{config.subtitle}</p>

          <form
            onSubmit={(e) => {
              e.preventDefault()
              const trimmed = url.trim()
              navigate(trimmed ? `/app?url=${encodeURIComponent(trimmed)}` : '/app')
            }}
            className="flex max-w-xl flex-col gap-2 sm:flex-row"
          >
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="Paste any YouTube playlist URL..."
              aria-label="YouTube playlist URL"
              className="min-h-[44px] flex-1 rounded-xl border border-[var(--glass-border)] bg-[var(--surface)] px-4 text-sm outline-none focus:border-[var(--accent)]"
            />
            <button
              type="submit"
              className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[var(--ink)] px-6 text-sm font-semibold text-[var(--bg)] shadow-sm transition hover:opacity-90"
            >
              Generate Free Roadmap
            </button>
          </form>
        </section>

        <section className="grid gap-4 sm:grid-cols-3">
          {config.steps.map((s) => (
            <div key={s.title} className="glass-panel rounded-2xl p-5">
              <h2 className="text-sm font-bold">{s.title}</h2>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--muted)]">{s.body}</p>
            </div>
          ))}
        </section>

        <section className="space-y-4">
          <h2 className="font-display text-2xl">Frequently Asked Questions</h2>
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                '@context': 'https://schema.org',
                '@type': 'FAQPage',
                mainEntity: config.faqs.map((f) => ({
                  '@type': 'Question',
                  name: f.q,
                  acceptedAnswer: { '@type': 'Answer', text: f.a },
                })),
              }),
            }}
          />
          <div className="space-y-3">
            {config.faqs.map((f) => (
              <div key={f.q} className="glass-panel rounded-xl p-5">
                <h3 className="text-sm font-bold">{f.q}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--muted)]">{f.a}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-3 border-t border-[var(--glass-border)] pt-6">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">Related Tools &amp; Guides</h2>
          <div className="flex flex-wrap gap-3">
            {config.related.map((r) => (
              <Link
                key={r.to}
                to={r.to}
                className="rounded-xl border border-[var(--glass-border)] px-3.5 py-2 text-xs font-semibold hover:border-[var(--accent)]"
              >
                {r.label}
              </Link>
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}
