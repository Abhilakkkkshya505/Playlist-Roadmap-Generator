# Phase 1 — Launch Readiness & Capacity Audit

**Date:** 2 January 2027  
**Target Window:** 2 Jan – 31 Jan 2027 (29 days)  
**Stretch Target:** 50,000 activated users

---

## 1. Honest Assessment of the 50,000 Target

- **Reality check:** Reaching **50,000 unique, activated users in 29 days** (~1,724 activated users/day) as a solo student with \$0–low budget is **extremely unlikely** without a breakout viral video or front-page Product Hunt/Hacker News + Reddit cascade.
- **Realistic 29-day range (pre-intake estimate):** **200–1,500 activated users** with consistent weekly distribution and zero critical product blockers. We will lock in channel-by-channel estimates after you answer the 5 intake questions.

---

## 2. Capacity & Limits Under Traffic (Verified From Code & Vercel Logs)

| Layer | Current Setup | Real Limit / Bottleneck |
| --- | --- | --- |
| **Playlist Extraction** | `yt-dlp` on Vercel serverless (`bom1`) | **Critical:** YouTube bot-blocks cloud IPs (`Sign in to confirm you're not a bot`) for transcript fetching; playlist metadata still works, but transcript-grounded tasks degrade to title-based when blocked. |
| **AI Generation** | `gemini-3.5-flash-lite` (Free tier) → `GroqAIProvider` fallback | **High:** Gemini Free tier has per-minute/per-day rate limits; a 30+ video playlist takes ~10+ sequential AI calls (~4–6s each = 40–60s). Vercel Hobby serverless functions can time out on very large uncached playlists. |
| **Shared Cache** | Supabase `playlist_cache` (`schema_version = 2`) | **Mitigation:** Repeat playlists hit Postgres in `<50ms` with **0 AI calls**, which is what makes viral traffic survivable. |
| **Frontend & Storage** | Static Vite + 20 prerendered routes + IndexedDB | Scales to 50,000+ visitors easily on Vercel CDN; progress is local-first (no DB write per checkbox). |
| **Estimated Daily Uncached Capacity** | ~150–400 *unique* uncached playlists/day on Gemini Free tier before hitting `429`s; **10,000+ cached playlists/day** if popular playlists are pre-warmed. |

---

## 3. Conversion Leaks (Landing Page → First Completed Task)

1. **Cold-start latency on `/app`:** New visitors pasting a 50-video playlist wait 30–60s on first generation. If it's uncached, drop-off is high.
2. **Sample playlists not pre-warmed:** Clicking a sample button on `/` navigates to `/app?url=...` (prefills the box) but still requires clicking **Generate Roadmap** and waiting if not already in `playlist_cache`.
3. **Auth/Clerk bundle weight:** `clerk-BeWV4B6Q.js` (`279.59 kB`) is split now, but still not needed for guest first-run activation.
4. **Legal `DRAFT` banners:** `/privacy` and `/terms` still show `DRAFT` banners, which can hurt trust for cautious users.

---

## 4. Prioritised Blockers Before Promotion

| Priority | Blocker | Impact | Fix |
| --- | --- | --- | --- |
| **Critical** | Pre-warm `playlist_cache` for the 3 sample playlists + top 10–20 popular coding/DSA playlists | Eliminates 40–60s wait for first-time visitors | Run each sample/popular playlist once in prod so it's cached in Supabase |
| **Critical** | Long-playlist serverless timeout risk (>60s) | Visitors pasting 100+ video playlists see errors | Cap or batch larger playlists faster, or show clear progress + partial resume |
| **High** | Auto-submit or 1-click instant load for `/app?url=...` sample clicks | Reduces friction from `/` → `/roadmap/:id` | Trigger generation automatically when `?url=` comes from a sample button |
| **Medium** | `DRAFT` banner on `/privacy` & `/terms` | Hurts trust | Review and remove `DRAFT` notice |
