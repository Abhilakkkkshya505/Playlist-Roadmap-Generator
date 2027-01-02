# SEO Audit — Ranking for "playlist roadmap creator"

**Site:** https://playlist-roadmap-generator.vercel.app  
**Date:** 2 January 2027  
**Current Milestone Stage:** **Pages Submitted** (Google Search Console verified, `sitemap.xml` submitted on 2 Jan 2027; indexation pending 24–72h).

---

## 1. Live HTTP, Non-JS HTML & Technical Audit (Observed)

| Route | HTTP Status | Non-JS `<title>` | Non-JS `<h1>` | Canonical | Issue |
| --- | --- | --- | --- | --- | --- |
| `/` | `200` | `Playlist Roadmap Generator — Free YouTube Study Planner & AI Course Scheduler` | `Finish the YouTube courses you start.` | Self-referencing `/` | Good (can align closer to "creator") |
| `/about` | `200` | `About — Playlist Roadmap Generator` | `About Playlist Roadmap Generator` | Self-referencing `/about` | Pass |
| `/faq` | `200` | `FAQ — Playlist Roadmap Generator` | `Frequently Asked Questions` | Self-referencing `/faq` | Pass |
| `/guides` | `200` | `Study Guides & Roadmaps — Playlist Roadmap Generator` | `Study Guides` | Self-referencing `/guides` | Pass |
| `/youtube-playlist-planner` | `200` | `YouTube Playlist Planner — Free AI Study Schedule & Course Tracker` | `Turn Any YouTube Playlist Into a Study Plan` | Self-referencing | Pass |
| `/robots.txt` | `200` | — | — | — | Pass |
| `/sitemap.xml` | `200` | — | — | — | Pass |
| `/llms.txt` | `200` | — | — | — | Pass |
| `/og-image.jpg` | `200` | — | — | — | Pass |
| `/googlee0dc7a512a1321de.html` | `200` | — | — | — | Pass |
| `/definitely-not-a-real-page-xyz` | **`200` (Soft 404)** | `/` title | `/` `<h1>` | **`/` canonical** | **Fix needed:** serves homepage HTML instead of real `404` |

### Key Technical Gaps Found
1. **No `/playlist-roadmap-creator` landing page yet** — the exact target query `"playlist roadmap creator"` does not have a dedicated route with matching `H1`, `<title>`, and canonical.
2. **Soft 404 on unknown routes** — `/definitely-not-a-real-page-xyz` returns `HTTP 200` with `/` HTML and `/` canonical.
3. **Prerendered `<main>` copy is minimal** — public routes currently prerender a short `<h1>` + 1–2 line `<p>` instead of the full visible FAQ/features/worked example HTML.
4. **`/playlist-roadmap-creator` structured data** — need `WebApplication` + `BreadcrumbList` + `FAQPage` matching the visible page content.
5. **Vercel preview deployments** — not directly checked in this pass; confirm `X-Robots-Tag: noindex` is active on preview URLs (Vercel applies this by default on non-production previews).
6. **Live mobile Core Web Vitals (post-fix)** — earlier Lighthouse audit showed **100 Accessibility, 100 SEO, 96 Best Practices**, and we fixed the 217 KiB logo + render-blocking CSS + Clerk chunk split (`36e37f6`), but have not re-run Lighthouse after that push.

---

## 2. Competitor & SERP Study

### A. `"playlist roadmap creator"`
*(Note: web search results vary by location/personalization and mix 3 intents—learning, visual product roadmaps, and music playlists.)*

| Result / Player | Page Type | What They Offer | Intent / Gap | Compete? |
| --- | --- | --- | --- | --- |
| **Agensi (`agensi.io`)** | AI agent skill listing | Describes a "Playlist Roadmap Creator" skill for YouTube courses | **Not a live free web app** | **Yes — strong gap** |
| **Canva / Miro / Creately** | Visual roadmap builders | Drag-and-drop project/product roadmap templates | Project roadmaps, not YouTube courses | **Yes (clear disambiguation)** |
| **Venngage / Visme** | Infographic roadmap tools | AI roadmap charts | Product/business timelines | **Yes** |
| **Tune My Music / Playlistable / Chosic / Sort by Tune / Trackify** | Music playlist tools | Spotify / Apple Music playlist generation & sorting | **Music playlists**, not learning | **Yes — state "YouTube learning playlists (not music)" clearly** |

### B. `"youtube roadmap generator"` / `"youtube playlist to study plan"`

| Competitor | Page Type | Strength | Gap We Fill |
| --- | --- | --- | --- |
| **SyncStudy (`syncstudy.in`)** | Web app | Distraction-free player, notes, backlog planner | Requires login; we are **free, no-login, local-first (IndexedDB)** |
| **PlanYT** | Chrome extension | Splits playlists into daily targets | Extension install required; we work in any browser with zero install |
| **Quick AI Notes / myfreshtools** | Web utility | Playlist runtime + exam date schedule | Thin practice tasks; we generate **rotating assignments + official doc links** |
| **AchvMate** | Web tool | Single YouTube video → milestone plan | Focused on single video; we handle full playlists up to 300 videos |
| **roadmap.sh** | Developer hub | Massive authority, visual skill trees | Static checklists; no real video scheduling or playback-speed math |

---

## 3. Recommended Next Phase (Phase 2 & 3)
1. Fix the **Soft 404** behavior (serve a dedicated `404.html` / `noindex` fallback).
2. Create **`/playlist-roadmap-creator`** with full prerendered HTML (above-the-fold working playlist input, 3 steps, worked example calculated by our scheduler, comparison vs plain playlist & spreadsheet, limitations, all 6 required FAQs, `WebApplication` + `BreadcrumbList` JSON-LD, and clear "not affiliated with YouTube" + "for learning playlists, not music" framing).
3. Enrich prerendered HTML for `/`, `/about`, `/faq`, and `/guides` so non-JS crawlers see full readable content.
4. Create `docs/seo/tracker.md` for weekly GSC tracking.
