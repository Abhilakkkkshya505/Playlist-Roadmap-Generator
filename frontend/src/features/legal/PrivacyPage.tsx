import { Link } from 'react-router-dom'
import { useSeoMeta } from '../../app/useSeoMeta'

export function PrivacyPage() {
  useSeoMeta({
    title: 'Privacy Policy — Playlist Roadmap Generator',
    description: 'How Playlist Roadmap Generator handles local-first IndexedDB storage, AI processing, optional sign-in, and feedback data.',
    canonicalPath: '/privacy',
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
        <h1 className="font-display text-4xl sm:text-5xl">Privacy Policy</h1>
        <p className="text-xs text-[var(--muted)]">
          Effective Date: 1 January 2027 · Last Updated: 1 January 2027 · Operator: Abhilakshya Kumar, Faridabad, India
        </p>
      </header>

      <div className="glass-panel space-y-5 rounded-2xl p-6 sm:p-8">
        <section className="space-y-2">
          <h2 className="text-base font-bold">1. Overview &amp; Scope</h2>
          <p className="text-[var(--muted)]">
            This Privacy Policy explains how Abhilakshya Kumar (&ldquo;we&rdquo;, &ldquo;us&rdquo;) collects, uses, stores, and protects information when you use Playlist Roadmap Generator. It is drafted to align with India&rsquo;s <strong>Digital Personal Data Protection Act, 2023 (DPDP Act)</strong> and the <strong>DPDP Rules, 2025</strong>.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold">2. Data We Collect &amp; Where It Lives</h2>
          <ul className="list-disc space-y-1.5 pl-5 text-[var(--muted)]">
            <li><strong>Local Browser Storage (IndexedDB / localStorage):</strong> Your saved roadmaps, video/task completion checkboxes, skipped items, practice-minute overrides, playback speed, daily hours, and theme preference are stored <em>locally in your browser</em>. We do not sync or store this learning progress on our servers.</li>
            <li><strong>Playlist URLs &amp; Metadata:</strong> When you submit a YouTube playlist URL, our backend extracts public/unlisted video titles, URLs, and durations using <code>yt-dlp</code> solely to build your roadmap and return it to your browser. Transcript fetching is behind a server-side interface and is currently disabled by default.</li>
            <li><strong>Optional Account (Clerk):</strong> Sign-in is optional. If you sign in, authentication is handled by <strong>Clerk</strong>. We never see or store your password.</li>
            <li><strong>Feedback Submissions (Supabase Postgres):</strong> If you submit the feedback form, we store your rating (1–5), message, optional display name, optional email address (private, never shown publicly), whether you opted in to public display, and moderation status in Supabase Postgres (accessed only through our FastAPI backend with row-level security enabled). Only entries that are both <em>approved</em> and marked <em>allow_public</em> appear in &ldquo;What users say&rdquo;.</li>
            <li><strong>Server Operational Data:</strong> Our backend applies temporary in-memory rate limiting per IP address (<code>5 requests/minute</code>) on <code>/api/roadmaps</code> and <code>/api/feedback</code> to prevent abuse. Job records are kept in memory only and expire after 1 hour.</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold">3. Purpose of Processing</h2>
          <ul className="list-disc space-y-1.5 pl-5 text-[var(--muted)]">
            <li>Generating structured study phases, takeaways, and practice tasks from submitted playlists.</li>
            <li>Operating the feedback channel and responding to users who voluntarily provide an email address.</li>
            <li>Maintaining service security, preventing abuse, and enforcing rate limits.</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold">4. Data Sent to Third Parties</h2>
          <ul className="list-disc space-y-1.5 pl-5 text-[var(--muted)]">
            <li><strong>Groq (AI Provider):</strong> Video titles, playlist title, channel name, and durations are sent to Groq&rsquo;s API (when configured) to generate topic phases, takeaways, and practice tasks. If Groq is unavailable or unconfigured, a local deterministic fallback generator runs on our backend without sending data to Groq. Do not submit private or sensitive personal information inside playlist titles.</li>
            <li><strong>Clerk (Authentication):</strong> If you choose to sign in, Clerk processes your authentication credentials and session under Clerk&rsquo;s own privacy policy.</li>
            <li><strong>YouTube:</strong> Clicking a video link opens YouTube in a new tab under YouTube&rsquo;s own Terms of Service and Privacy Policy.</li>
            <li><strong>Hosting (Vercel):</strong> The web app and serverless API are hosted on Vercel, which processes standard network request metadata (IP address, headers) to deliver the site.</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold">5. Retention &amp; Deletion</h2>
          <ul className="list-disc space-y-1.5 pl-5 text-[var(--muted)]">
            <li><strong>Browser data:</strong> Kept until you clear site data or click <strong>Delete All Data</strong> inside <em>Settings &amp; Backup</em>.</li>
            <li><strong>Extraction/generation jobs:</strong> Held in memory on the backend and automatically pruned after 1 hour.</li>
            <li><strong>Feedback:</strong> Retained only as long as needed to review and act on product feedback. You may request deletion at any time.</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold">6. Your Rights &amp; Withdrawing Consent</h2>
          <p className="text-[var(--muted)]">
            Under the DPDP Act, 2023, you have the right to access, correct, update, or request erasure of your personal data, withdraw consent where processing relies on consent, and submit a grievance. You can export or erase all local roadmap data immediately inside <strong>Settings &amp; Backup</strong>. For account or feedback deletion requests, email <strong>itsabhilakshya@gmail.com</strong>.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold">7. Children&rsquo;s Privacy</h2>
          <p className="text-[var(--muted)]">
            This service is intended solely for individuals aged <strong>18 and above</strong>. We do not knowingly collect personal data from children under 18. If you believe a child has submitted personal data, please contact itsabhilakshya@gmail.com so we can delete it promptly.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold">8. Security Measures</h2>
          <p className="text-[var(--muted)]">
            API keys are stored server-side only. All API inputs are validated with strict schemas and bounded payload sizes (`64 KB` max). Security headers (`nosniff`, `DENY`, `Referrer-Policy`, `Permissions-Policy`) and per-IP rate limiting are enabled. No internet service can guarantee absolute security.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold">9. Changes &amp; Grievance Contact</h2>
          <p className="text-[var(--muted)]">
            We may update this Privacy Policy as features evolve. Material changes will be reflected by updating the Effective Date above.
          </p>
          <p className="text-[var(--muted)]">
            <strong>Grievance Officer / Contact:</strong> Abhilakshya Kumar · itsabhilakshya@gmail.com · Faridabad, Haryana, India
          </p>
        </section>
      </div>
    </div>
  )
}
