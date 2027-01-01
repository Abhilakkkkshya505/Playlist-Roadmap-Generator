import { Link, useParams } from 'react-router-dom'
import { useSeoMeta } from '../../app/useSeoMeta'
import { GUIDES } from './guidesData'

export function GuidesIndexPage() {
  useSeoMeta({
    title: 'Study Guides & Roadmaps — Playlist Roadmap Generator',
    description:
      'Practical guides on finishing YouTube courses, escaping tutorial hell, and building effective study schedules.',
    canonicalPath: '/guides',
  })

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-12 sm:px-6">
      <Link to="/" className="text-xs font-semibold text-[var(--accent)] hover:underline">
        ← Back to Home
      </Link>
      <header className="space-y-2">
        <h1 className="font-display text-4xl sm:text-5xl">Study Guides</h1>
        <p className="text-sm text-[var(--muted)]">
          Actionable playbooks for finishing YouTube courses and building consistent study habits.
        </p>
      </header>
      <div className="grid gap-4 sm:grid-cols-2">
        {GUIDES.map((g) => (
          <Link
            key={g.slug}
            to={`/guides/${g.slug}`}
            className="glass-panel block rounded-2xl p-5 transition hover:border-[var(--accent)]"
          >
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--accent)]">
              {g.category} · {g.readTime}
            </div>
            <h2 className="mt-1.5 text-base font-bold">{g.title}</h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--muted)]">{g.description}</p>
          </Link>
        ))}
      </div>
    </div>
  )
}

export function GuideDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const article = GUIDES.find((g) => g.slug === slug)

  useSeoMeta({
    title: article ? `${article.title} — Playlist Roadmap Generator` : 'Guide Not Found',
    description: article?.description ?? 'Study guide not found.',
    canonicalPath: article ? `/guides/${article.slug}` : undefined,
    noIndex: !article,
  })

  if (!article) {
    return (
      <div className="mx-auto max-w-3xl space-y-4 px-4 py-16 text-center">
        <h1 className="font-display text-3xl">Guide not found</h1>
        <Link to="/guides" className="text-xs font-semibold text-[var(--accent)] hover:underline">
          ← Browse all guides
        </Link>
      </div>
    )
  }

  return (
    <article className="mx-auto max-w-3xl space-y-6 px-4 py-12 sm:px-6">
      <Link to="/guides" className="text-xs font-semibold text-[var(--accent)] hover:underline">
        ← All Guides
      </Link>
      <header className="space-y-2">
        <div className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
          {article.category} · {article.readTime}
        </div>
        <h1 className="font-display text-3xl leading-tight sm:text-4xl">{article.title}</h1>
        <p className="text-sm text-[var(--muted)]">{article.description}</p>
      </header>
      <div className="glass-panel space-y-6 rounded-2xl p-6 sm:p-8">
        {article.sections.map((s) => (
          <section key={s.heading} className="space-y-2">
            <h2 className="text-lg font-bold">{s.heading}</h2>
            <p className="text-sm leading-relaxed text-[var(--muted)]">{s.body}</p>
          </section>
        ))}
        <div className="border-t border-[var(--glass-border)] pt-4">
          <Link
            to="/app"
            className="inline-flex min-h-[40px] items-center rounded-xl bg-[var(--ink)] px-5 text-xs font-semibold text-[var(--bg)]"
          >
            Try Playlist Roadmap Generator Free →
          </Link>
        </div>
      </div>
    </article>
  )
}
