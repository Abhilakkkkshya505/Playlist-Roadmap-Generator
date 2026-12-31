import { Link } from 'react-router-dom'

export function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-5 px-4 py-12 text-xs leading-relaxed">
      <Link to="/" className="font-semibold text-[var(--accent)]">← Back to Home</Link>
      <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 font-semibold">
        DRAFT — Needs legal review before public launch.
      </div>
      <h1 className="font-display text-4xl">Terms of Service</h1>
      <p className="text-[var(--muted)]">Effective Date: [EFFECTIVE_DATE] · Operator: [OPERATOR_NAME], [CITY], India</p>
      <h2 className="text-sm font-bold">1. Eligibility &amp; Acceptable Use</h2>
      <p>You must be at least 18 years old to use this service. Do not abuse, scrape, or overload the API.</p>
      <h2 className="text-sm font-bold">2. AI Content &amp; No Guarantees</h2>
      <p>Takeaways and practice tasks are AI-generated from video titles and may be inaccurate. We do not guarantee learning outcomes.</p>
      <h2 className="text-sm font-bold">3. YouTube Content</h2>
      <p>All YouTube videos and metadata belong to their respective owners. This app is not affiliated with YouTube or Google.</p>
      <h2 className="text-sm font-bold">4. Governing Law &amp; Contact</h2>
      <p>Governed by the laws of India. Contact: [CONTACT_EMAIL], [ADDRESS], [CITY].</p>
    </div>
  )
}
