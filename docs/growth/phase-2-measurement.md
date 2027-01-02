# Phase 2 — Measurement & Funnel Plan

**Constraints:** 5–6 hrs/week · ₹500 budget · 0 current traffic · College clubs & groups

---

## 1. Recommended Stack (₹0, Privacy-Friendly)

1. **Vercel Web Analytics (`@vercel/analytics` — already installed):**
   - Zero cookies, GDPR/DPDP-friendly, no extra bundle bloat.
   - Use `track(eventName, properties)` for product funnel events.
2. **Google Search Console (already verified & sitemap submitted):**
   - Tracks organic impressions, clicks, queries, and indexation.
3. **UTM Attribution (in-app):**
   - Capture `?utm_source=`, `?utm_medium=`, `?utm_campaign=` on initial landing into `sessionStorage` and attach to `track()` events so you know which club, Reddit post, or short video drove **activated** users (not just clicks).

---

## 2. Events to Track

| Event Name | Trigger | Properties |
| --- | --- | --- |
| `landing_view` | `/` or SEO landing page mount | `path`, `utm_source`, `utm_medium` |
| `url_submitted` | User submits playlist URL on `/` or `/app` | `source_page`, `utm_source` |
| `generation_succeeded` | Job finishes (`status === 'done'`) | `video_count`, `cached` (bool), `duration_ms` |
| `generation_failed` | Job fails (`status === 'failed'`) | `reason`, `duration_ms` |
| `first_completion` | User checks off their 1st video or assignment (once per browser) | `item_type` (`video` \| `assignment`), `utm_source` |
| `day7_return` | User completes an item ≥ 7 days after `first_seen_at` | `days_since_first` |
| `share_clicked` | User clicks Share / Export `.ics` / Export CSV | `share_type` |

---

## 3. Simple Activation Funnel

```text
100%  Landing View (/)
  ↓   ~25–40% submit a URL
 30%  URL Submitted
  ↓   ~85–95% succeed (higher when pre-cached)
 27%  Generation Succeeded  [USER]
  ↓   ~40–60% check off 1st video/task
 13%  First Completion      [ACTIVATED]
  ↓   ~15–25% return within 7 days & complete another
  3%  Day-7 Return          [RETAINED]
```

*(Directional benchmarks; we will replace these with your real numbers after Week 1.)*

---

## 4. Privacy Policy Update Needed
- Add a 1-sentence note in `/privacy` stating that anonymous, cookieless product events (e.g., generation success/failure, first completion, UTM source) are recorded via Vercel Analytics without storing personal data.
