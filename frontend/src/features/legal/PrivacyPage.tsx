import { Link } from 'react-router-dom'

export function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-5 px-4 py-12 text-xs leading-relaxed">
      <Link to="/" className="font-semibold text-[var(--accent)]">← Back to Home</Link>
      <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 font-semibold">
        DRAFT — Needs legal review before public launch.
      </div>
      <h1 className="font-display text-4xl">Privacy Policy</h1>
      <p className="text-[var(--muted)]">Effective Date: [EFFECTIVE_DATE] · Operator: [OPERATOR_NAME], [CITY], India</p>
      <p>
        This Privacy Policy explains how [OPERATOR_NAME] handles data in Playlist Roadmap Generator in alignment with India’s Digital Personal Data Protection Act, 2023 (DPDP Act) and DPDP Rules, 2025.
      </p>
      <h2 className="text-sm font-bold">1. Data We Collect &amp; Store</h2>
      <p>
        <strong>Local Browser Storage:</strong> Your roadmaps, watched status, practice tasks, and preferences are stored locally in your browser’s IndexedDB. We do not sync this data to our servers.
      </p>
      <p>
        <strong>Optional Sign-In (Clerk):</strong> If you choose to sign in, authentication is handled by Clerk. We do not store passwords.
      </p>
      <p>
        <strong>AI Processing:</strong> Playlist titles and durations you submit are sent to our AI provider (Groq) to generate phases and practice tasks.
      </p>
      <p>
        <strong>Feedback:</strong> If you submit feedback, we store your rating, message, and optional email.
      </p>
      <h2 className="text-sm font-bold">2. Your Rights &amp; Deletion</h2>
      <p>
        You can delete all local data anytime in Settings &amp; Backup. For account or feedback deletion, contact [CONTACT_EMAIL] ([ADDRESS], [CITY]).
      </p>
      <h2 className="text-sm font-bold">3. Children</h2>
      <p>This service is intended for users aged 18 and above.</p>
    </div>
  )
}
