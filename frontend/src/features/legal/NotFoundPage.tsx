import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
      <h1 className="font-display text-6xl">404</h1>
      <p className="text-sm text-[var(--muted)]">This page doesn’t exist.</p>
      <Link to="/" className="rounded-xl bg-[var(--accent)] px-5 py-2.5 text-xs font-semibold text-white">
        Go Home
      </Link>
    </div>
  )
}
