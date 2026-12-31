import { Link } from 'react-router-dom'
import { FAQ_ITEMS } from '../marketing/LandingPage'

export function FaqPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-12">
      <Link to="/" className="text-xs font-semibold text-[var(--accent)]">← Back to Home</Link>
      <h1 className="font-display text-4xl">Frequently Asked Questions</h1>
      <div className="space-y-3">
        {FAQ_ITEMS.map((item) => (
          <div key={item.q} className="glass-panel rounded-xl p-5">
            <h2 className="text-sm font-bold">{item.q}</h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--muted)]">{item.a}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
