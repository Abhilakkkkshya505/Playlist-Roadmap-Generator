import { Link } from 'react-router-dom'
import { useSeoMeta } from '../../app/useSeoMeta'

export function TermsPage() {
  useSeoMeta({
    title: 'Terms of Service — Playlist Roadmap Generator',
    description: 'Terms of Service for Playlist Roadmap Generator.',
    canonicalPath: '/terms',
  })
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-12 text-xs leading-relaxed sm:text-sm">
      <Link to="/" className="font-semibold text-[var(--accent)] hover:underline">
        ← Back to Home
      </Link>

      <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-xs font-semibold">
        DRAFT — Needs review by a qualified lawyer before public or commercial launch.
      </div>

      <header className="space-y-2">
        <h1 className="font-display text-4xl sm:text-5xl">Terms of Service</h1>
        <p className="text-xs text-[var(--muted)]">
          Effective Date: 1 January 2027 · Last Updated: 1 January 2027 · Operator: Abhilakshya Kumar, Faridabad, India
        </p>
      </header>

      <div className="glass-panel space-y-5 rounded-2xl p-6 sm:p-8">
        <section className="space-y-2">
          <h2 className="text-base font-bold">1. Acceptance of Terms</h2>
          <p className="text-[var(--muted)]">
            By accessing or using Playlist Roadmap Generator (the &ldquo;Service&rdquo;), operated by Abhilakshya Kumar, you agree to be bound by these Terms of Service and our{' '}
            <Link to="/privacy" className="text-[var(--accent)] hover:underline">
              Privacy Policy
            </Link>
            . If you do not agree, do not use the Service.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold">2. Eligibility</h2>
          <p className="text-[var(--muted)]">
            You must be at least <strong>18 years old</strong> to use the Service. By using it, you represent that you meet this requirement.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold">3. Accounts &amp; Guest Use</h2>
          <p className="text-[var(--muted)]">
            You may use the core features as a guest without creating an account. If you choose to sign in via Clerk, you are responsible for maintaining the security of your account. Signing in does not currently enable cloud sync; your roadmaps remain stored locally in your browser.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold">4. Acceptable Use</h2>
          <ul className="list-disc space-y-1.5 pl-5 text-[var(--muted)]">
            <li>Do not attempt to bypass rate limits, spam the feedback or generation endpoints, or disrupt the Service.</li>
            <li>Do not submit malicious payloads, automated scraping traffic, or illegal content.</li>
            <li>Use the Service only for lawful personal or educational planning.</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold">5. AI-Generated Content &amp; No Guarantees</h2>
          <p className="text-[var(--muted)]">
            Topic phases, one-line takeaways, practice tasks, and time estimates are generated automatically from video titles and durations (or a local fallback generator when the AI provider is unavailable). AI outputs may be incomplete or inaccurate. We make no guarantees regarding accuracy, exam performance, interview outcomes, or learning results.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold">6. YouTube Content &amp; No Affiliation</h2>
          <p className="text-[var(--muted)]">
            All video content, titles, thumbnails, and links belong to their respective creators and copyright holders on YouTube. Playlist Roadmap Generator is an independent project and is <strong>not affiliated with, endorsed by, or sponsored by YouTube or Google</strong>.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold">7. Availability &amp; External Dependencies</h2>
          <p className="text-[var(--muted)]">
            The Service depends on third-party services (including YouTube, Groq, Clerk, and Vercel). Features such as playlist extraction or AI generation may be temporarily unavailable, rate-limited, or modified without notice. We provide the Service &ldquo;as is&rdquo; and &ldquo;as available&rdquo;.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold">8. Limitation of Liability</h2>
          <p className="text-[var(--muted)]">
            To the maximum extent permitted by applicable law, Abhilakshya Kumar shall not be liable for any indirect, incidental, special, consequential, or punitive damages, or loss of local browser data, arising from your use of or inability to use the Service.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold">9. Termination</h2>
          <p className="text-[var(--muted)]">
            We may suspend or restrict access if you violate these Terms or abuse the API. You may stop using the Service at any time and clear all local data via <strong>Settings &amp; Backup</strong>.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold">10. Governing Law &amp; Contact</h2>
          <p className="text-[var(--muted)]">
            These Terms are governed by the laws of <strong>India</strong>, and any disputes shall be subject to the competent courts in Faridabad, India.
          </p>
          <p className="text-[var(--muted)]">
            <strong>Contact:</strong> Abhilakshya Kumar · itsabhilakshya@gmail.com · Faridabad, Haryana, India
          </p>
        </section>
      </div>
    </div>
  )
}
