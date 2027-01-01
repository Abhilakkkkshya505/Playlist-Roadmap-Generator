<div align="center">

# Playlist Roadmap Generator

Turn a YouTube playlist into a phased study roadmap with practice tasks, progress tracking, and a live daily schedule.

[![Live Demo](https://img.shields.io/badge/Live_Demo-Vercel-000000?style=flat-square&logo=vercel&logoColor=white)](https://playlist-roadmap-generator.vercel.app/)
[![CI](https://github.com/Abhilakkkkshya505/Playlist-Roadmap-Generator/actions/workflows/ci.yml/badge.svg)](https://github.com/Abhilakkkkshya505/Playlist-Roadmap-Generator/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-2563eb.svg?style=flat-square)](./LICENSE)
[![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688?style=flat-square&logo=fastapi&logoColor=white)](./backend)
[![React 19](https://img.shields.io/badge/Frontend-React_19_+_TS-61DAFB?style=flat-square&logo=react&logoColor=black)](./frontend)
[![Tailwind CSS v4](https://img.shields.io/badge/Style-Tailwind_v4-38B2AC?style=flat-square&logo=tailwind-css&logoColor=white)](./frontend)

[Live Demo](https://playlist-roadmap-generator.vercel.app/) · [Architecture & Spec](./docs/SPEC.md) · [Security Policy](./SECURITY.md) · [Issues](https://github.com/Abhilakkkkshya505/Playlist-Roadmap-Generator/issues)

</div>

---

## Preview

![Playlist Roadmap Generator animated banner](./docs/screenshots/hero-banner.svg)

![Roadmap Overview showing phases, progress bar, and next video](./docs/screenshots/roadmap-overview.jpg)

---

## Table of Contents

- [Why This Exists](#why-this-exists)
- [Features](#features)
- [Screenshots](#screenshots)
- [How to Use It](#how-to-use-it)
- [How Scheduling Works](#how-scheduling-works)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Configuration](#configuration)
- [API Reference](#api-reference)
- [Testing and CI](#testing-and-ci)
- [Deployment](#deployment)
- [Privacy and Security](#privacy-and-security)
- [Troubleshooting](#troubleshooting)
- [FAQ](#faq)
- [Known Limitations](#known-limitations)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [License and Author](#license-and-author)

---

## Why This Exists

Long YouTube courses are easy to bookmark and hard to finish. A playlist page shows a flat list of titles—it does not tell you which topic stage you are in, what to practice after each video, how much time remains at your playback speed, or when you will finish.

**Playlist Roadmap Generator** takes a public or unlisted YouTube playlist URL, extracts real video metadata with `yt-dlp`, groups the videos into contiguous topic phases with a takeaway and practice task per video, and runs a pure TypeScript scheduler in the browser so you can track progress and replan instantly without calling the backend again.

---

## Features

### Import
- Accepts `youtube.com`, `m.youtube.com`, `music.youtube.com`, and `youtu.be` URLs containing a `list=` parameter.
- Parses and validates the playlist ID server-side; constructs canonical `https://www.youtube.com/playlist?list=<id>` URLs before invoking `yt-dlp`.
- Excludes private, deleted, unavailable, and live/upcoming videos without durations, returning them separately with a reason.
- Rejects auto-generated YouTube Mixes (`RD...`) and playlists exceeding `MAX_PLAYLIST_VIDEOS` (default `300`).
- Preserves duplicate video entries as separate items by playlist position.

### AI Generation
- Two-stage generation behind an `AIProvider` protocol (`GroqAIProvider` and deterministic `FakeAIProvider`):
  1. **Structure**: groups videos into contiguous 1-based topic phases with a name, summary, and learning objectives.
  2. **Content**: generates a one-sentence takeaway, practice task, and `practice_minutes` (`5..120`) in batches of 10.
- Validates phase invariants (contiguous ranges covering `1..N`, no empty phases) with up to 2 retries.
- Video titles, URLs, and durations always come from extracted YouTube metadata, never from the model.
- Automatically falls back to the local deterministic generator (`FakeAIProvider`) if Groq fails or is unconfigured, so roadmap creation still completes.

### Scheduling
- Pure TypeScript engine in `frontend/src/domain/scheduler.ts` with zero React or browser API dependencies.
- `Hours a day` (`1h`–`6h` quick pills) and `Playback speed` (`1×`, `1.25×`, `1.5×`, `1.75×`, `2×`).
- **Finish in (days)** input (`1`–`365`) that calculates the required `hoursPerDay` (`0.25`–`12`).
- **Normal** view (day cards with `← Prev` / `Next day →` and `Show all N days`) and **Calendar** view (7-column grid).
- Splits videos longer than the remaining daily budget across consecutive days with `(from Xm)` labels.

### Progress
- Checkboxes for both video completion and practice task completion, plus editable practice minutes (`0`–`180`).
- Lectures remain in their assigned day card and are marked `✓` with strikethrough when both video and task are completed.
- Skip/unskip toggle excludes items from remaining work without deleting them.
- Completion percentage is calculated at `1×` so changing playback speed never alters progress.
- Local-day streak counter tracks consecutive days with at least one completed video or task.

### Interface
- Landing page (`/`) with glass UI, self-hosted **Patrick Hand** / **Instrument Serif** / **Inter** fonts, `Textmorph` hero text, `LightGlassButton` CTAs, roadmap preview, problem statement, usage examples, FAQ accordion, and feedback form.
- App workspace (`/app`) with a ChatGPT/Gemini-style persistent sidebar (collapsible drawer on mobile) to switch between saved roadmaps.
- Dedicated `/roadmap/:id`, `/settings`, `/faq`, `/privacy`, `/terms`, and `404` pages.
- Top-right `☀ Light / ☾ Dark` toggle with a dot-grid light theme and dark gradient-mesh theme; respects `prefers-reduced-motion`.

### Data and Accounts
- Local-first persistence in **IndexedDB** (`playlist-roadmap-db`, schema version `1`) with automatic `localStorage` fallback.
- JSON backup export and validated JSON backup import in `/settings`.
- Optional **Clerk** authentication (`@clerk/clerk-react`) via `VITE_CLERK_PUBLISHABLE_KEY`; guests keep full core features with local storage.
- Feedback submission endpoint (`POST /api/feedback`) with rating (`1..5`), message, optional email, and honeypot spam protection.

---

## Screenshots

| Roadmap Overview | Day-by-Day Plan |
| :---: | :---: |
| ![Roadmap Overview](./docs/screenshots/roadmap-overview.jpg) | ![Day-by-Day Plan](./docs/screenshots/day-by-day-plan.jpg) |

*Additional screenshots to capture from the running app if desired: `/app` workspace, Calendar view, `/settings`, dark theme, and 360px mobile drawer.*

---

## How to Use It

1. Open [https://playlist-roadmap-generator.vercel.app/](https://playlist-roadmap-generator.vercel.app/) (or `http://localhost:5173/` locally).
2. Click **Get started** to open `/app`.
3. Paste a public or unlisted YouTube playlist URL (for example, a DSA or framework course) and click **Generate Roadmap**.
4. Watch the live SSE progress stages: `extracting` → `structuring` → `writing_tasks` → `validating` → `done`.
5. On `/roadmap/:id`:
   - Click **Watch on YouTube** on the **Up next** banner to open the next video.
   - Adjust **Hours a day**, **Playback speed**, or **Finish in (days)** to repack the schedule immediately.
   - Toggle between **Normal** and **Calendar** views, or click **← Prev** / **Next day →**.
   - Click any lecture inside a day card or under **Every video, by phase** to toggle completion, edit practice minutes, or skip it.
6. Use `/settings` to switch theme, export/import a JSON backup, or delete all local data.

---

## How Scheduling Works

All calculations live in `frontend/src/domain/scheduler.ts`:

- **Daily budget**: `hoursPerDay * 60` minutes (clamped to `0.25..12` hours).
- **Watch time**: `durationSeconds / 60 / playbackSpeed` (clamped to `0.25..2×`).
- **Practice time**: `practiceMinutesOverride ?? item.practiceMinutes` (unaffected by playback speed).
- **Video splitting**: If a video exceeds the space left in the current day, it fills the rest of that day and continues on the next day with `isSplitPart: true` and `resumeFromMinute`.
- **Skips**: Skipped items are excluded from the day grid, remaining time, and completion percentage denominator.
- **Completion %**: `(completed 1× video + practice minutes) / (all non-skipped 1× minutes)`.
- **Streak**: Consecutive dates with at least one `videoCompletedAt` or `taskCompletedAt` timestamp (stays alive through today).

### Numeric example
Suppose a playlist has two 60-minute videos with 15 minutes of practice each, `hoursPerDay = 1.5` (`90m/day`), and `playbackSpeed = 1.5×`:
- Video 1 watch time at `1.5×`: `60 / 1.5 = 40m` + `15m` practice = `55m` (fits in Day 1, `35m` left).
- Video 2 watch time at `1.5×`: `40m` → `35m` on Day 1, remaining `5m` + `15m` practice on Day 2 (`from 35m`).
- Completing Video 1 (video + task) marks `75 / 150 = 50%` at `1×`, regardless of playback speed.

---

## Architecture

### System Architecture

```mermaid
flowchart LR
    U[Browser] --> FE[React 19 + Vite SPA]
    FE <--> IDB[(IndexedDB / localStorage)]
    FE -->|POST /api/roadmaps| API[FastAPI Backend]
    FE -->|SSE /api/jobs/:id/events| API
    FE -->|POST /api/feedback| API
    API --> EXT[yt-dlp Flat Extractor]
    API --> AI[AIProvider: Groq / Fake fallback]
    API --> JOBS[(InMemoryJobStore · 1h TTL)]
    EXT --> GEN[Two-Stage Roadmap Generator]
    AI --> GEN
    GEN --> API
```

### Request Sequence

```mermaid
sequenceDiagram
    participant User
    participant FE as Frontend
    participant API as FastAPI
    participant EXT as yt-dlp
    participant AI as AIProvider

    User->>FE: Submit playlist URL
    FE->>API: POST /api/roadmaps { url }
    API-->>FE: 202 { jobId }
    FE->>API: GET /api/jobs/{jobId}/events (SSE)
    API->>EXT: Extract flat playlist metadata
    API->>AI: Stage 1 · Structure phases
    API->>AI: Stage 2 · Batched tasks (10/batch)
    API-->>FE: SSE stage=done
    FE->>API: GET /api/jobs/{jobId}
    API-->>FE: { roadmap, excludedVideos }
    FE->>FE: Save to IndexedDB & run scheduler
```

### Two-Stage AI Flow

```mermaid
flowchart TD
    V[Extracted videos: index, title, duration] --> S1[Stage 1: StructureResponse]
    S1 --> VAL1{Contiguous 1..N?}
    VAL1 -- No (max 2 retries) --> S1
    VAL1 -- Yes --> S2[Stage 2: TaskBatchResponse × batches of 10]
    S2 --> VAL2{Exact position match?}
    VAL2 -- No (max 2 retries) --> S2
    VAL2 -- Yes --> RM[Assemble Roadmap using extracted titles/URLs/durations]
```

---

## Tech Stack

| Layer | Choice | Why |
| :--- | :--- | :--- |
| Frontend | React 19, TypeScript (strict), Vite 6 | Fast dev/build, strict typing, static SPA deployment |
| Styling | Tailwind CSS v4, `@fontsource` | Utility styling + self-hosted fonts with zero external font dependency |
| State & Data | Zustand, TanStack Query, React Router 7 | Lightweight client state, server-state primitives, client routing |
| Persistence | IndexedDB (`localStorage` fallback) | Local-first storage with no database required for v1 |
| Auth (optional) | Clerk (`@clerk/clerk-react`) | Drop-in sign-in modal and user menu; guests unaffected |
| Backend | Python, FastAPI, Pydantic v2 | Typed schemas, OpenAPI, async SSE streaming |
| Extraction | `yt-dlp` | Flat playlist extraction without YouTube Data API quota setup |
| AI | Groq (OpenAI-compatible REST API) | Fast structured JSON output behind an `AIProvider` protocol |
| Testing | `pytest`, `ruff`, `vitest` | Fast unit, API, lint, and scheduler benchmark checks |
| Hosting | Vercel Services (`vercel.json`) | Single-domain deployment for `frontend` (Vite) and `backend` (FastAPI) |

---

## Project Structure

```text
├── frontend/
│   ├── src/
│   │   ├── app/                    # Layout (sidebar/drawer/theme), Zustand store
│   │   ├── components/originkit/   # Originkit Textmorph & LightGlassButton
│   │   ├── domain/                 # Pure TS types, scheduler.ts, scheduler.test.ts
│   │   ├── features/
│   │   │   ├── import/             # /app URL import & SSE progress view
│   │   │   ├── legal/              # /faq, /privacy, /terms, 404
│   │   │   ├── marketing/          # / landing page & feedback form
│   │   │   ├── roadmap/            # /roadmap/:id planner & checklists
│   │   │   └── settings/           # /settings theme, backup/restore, delete
│   │   └── storage/                # IndexedDB repository & backup validation
│   ├── .env.example
│   ├── package.json
│   └── vite.config.ts
├── backend/
│   ├── app/
│   │   ├── ai/                     # AIProvider protocol, GroqAIProvider, FakeAIProvider
│   │   ├── api/                    # jobs.py (SSE & roadmap API), feedback.py
│   │   ├── core/                   # security.py (per-IP RateLimiter)
│   │   ├── extraction/             # url_parser.py, extractor.py, models.py
│   │   ├── roadmap/                # generator.py, models.py
│   │   └── main.py                 # FastAPI app, CORS, security headers, 64 KB cap
│   ├── tests/                      # pytest suites (health, extraction, AI/API, feedback, security)
│   ├── .env.example
│   └── requirements.txt
├── docs/
│   ├── screenshots/                # README screenshots
│   ├── PROJECT_MEMORY.md
│   ├── SECURITY.md
│   └── SPEC.md
├── .github/workflows/ci.yml        # GitHub Actions CI
├── SECURITY.md                     # Vulnerability reporting policy
├── LICENSE                         # MIT License
└── vercel.json                     # Vercel multi-service config
```

---

## Getting Started

### Prerequisites
- **Python** 3.12+ (developed on 3.14; CI uses 3.12)
- **Node.js** 20+ (CI uses 22) and **npm**
- Optional: a [Groq](https://console.groq.com/) API key (without one, the backend uses the local fallback generator)
- Optional: a [Clerk](https://clerk.com/) publishable key for the Sign in button

### Windows (PowerShell)
```powershell
git clone https://github.com/Abhilakkkkshya505/Playlist-Roadmap-Generator.git
cd Playlist-Roadmap-Generator

# Backend
cd backend
python -m venv .venv
.\.venv\Scripts\python -m pip install -r requirements.txt
Copy-Item .env.example .env
.\.venv\Scripts\uvicorn app.main:app --reload

# Frontend (new terminal)
cd frontend
npm install
Copy-Item .env.example .env
npm run dev
```

### macOS / Linux
```bash
git clone https://github.com/Abhilakkkkshya505/Playlist-Roadmap-Generator.git
cd Playlist-Roadmap-Generator

# Backend
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload

# Frontend (new terminal)
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open `http://localhost:5173`. Vite proxies `/api` requests to `http://localhost:8000` in development.

---

## Configuration

### Backend (`backend/.env`)

| Variable | Required | Default | Purpose |
| :--- | :--- | :--- | :--- |
| `ENV` | No | `development` | Set to `production` to disable `/docs` and `/redoc` |
| `CORS_ORIGINS` | No | `http://localhost:5173` | Comma-separated allowed origins |
| `AI_PROVIDER` | No | `groq` | `groq` or `fake` (offline deterministic generator) |
| `AI_MODEL` | No | `openai/gpt-oss-20b` | Model ID sent to Groq chat completions |
| `GEMINI_API_KEY` | Recommended | `""` | Server-side Google Gemini API key (primary AI provider when set) |
| `GEMINI_MODEL` | No | `gemini-3.5-flash-lite` | Gemini model ID used by `GeminiAIProvider` |
| `GROQ_API_KEY` | Fallback | `""` | Server-side Groq API key (used as fallback if Gemini fails/rate-limits, or primary if `GEMINI_API_KEY` is unset) |
| `MAX_PLAYLIST_VIDEOS` | No | `300` | Maximum playlist entries allowed during extraction |
| `SUPABASE_URL` | For feedback & cache | `""` | Supabase project URL for storing feedback and caching generated roadmaps (`playlist_cache`) |
| `SUPABASE_SERVICE_ROLE_KEY` | For feedback | `""` | Server-only Supabase service role key (never expose to frontend) |

### Frontend (`frontend/.env`)

| Variable | Required | Default | Purpose |
| :--- | :--- | :--- | :--- |
| `VITE_CLERK_PUBLISHABLE_KEY` | No | unset | Enables `<ClerkProvider>`, Sign in modal, and `UserButton` |

---

## API Reference

| Method | Endpoint | Rate Limit | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | None | Returns `{ "status": "ok", "env": "..." }` |
| `POST` | `/api/roadmaps` | 5 / min / IP | Body `{ "url": "..." }` (`10..500` chars). Returns `202 { "jobId": "..." }` |
| `GET` | `/api/jobs/{jobId}/events` | None | SSE stream emitting `{ "stage", "message" }` |
| `GET` | `/api/jobs/{jobId}` | None | Returns job status, `roadmap`, `excludedVideos`, and `error` |
| `POST` | `/api/feedback` | 5 / min / IP | Saves rating (`1..5`), message, optional email; rejects filled honeypot `website` |

<details>
<summary><strong>SSE stages, error codes, and sample responses</strong></summary>

### SSE Stages
`queued` → `extracting` → `structuring` → `writing_tasks` → `validating` → `done` (or `failed`).

### Extraction Error Codes
`INVALID_URL`, `PRIVATE_PLAYLIST`, `EMPTY_PLAYLIST`, `MIX_PLAYLIST`, `OVERSIZED_PLAYLIST`, `TIMEOUT`, `NETWORK_ERROR`, `BLOCKED_BY_YOUTUBE`.

### Error Envelope
```json
{
  "code": "INVALID_URL",
  "message": "URL must be a valid youtube.com or youtu.be link.",
  "retryable": false
}
```
</details>

---

## Testing and CI

Run tests locally (no live YouTube or Groq calls are made in unit tests):

```bash
# Backend
cd backend
ruff check app tests
python -m pytest

# Frontend
cd frontend
npm test
npm run build
```

The scheduler benchmark test in `frontend/src/domain/scheduler.test.ts` asserts that scheduling 300 items completes in under `50ms` (reproduce with `cd frontend && npm test`).

GitHub Actions (`.github/workflows/ci.yml`) runs `ruff check app tests`, `python -m pytest`, `npm ci`, `npm test`, and `npm run build` on every push and pull request to `main` with `permissions: contents: read`.

---

## Deployment

This repository deploys to Vercel as a multi-service project configured in [`vercel.json`](./vercel.json):
- `backend` (`backend/`, FastAPI) serves `/api/(.*)`.
- `frontend` (`frontend/`, Vite) serves `/(.*)`.

Set the environment variables from [Configuration](#configuration) in your Vercel project settings (with `ENV=production` and `CORS_ORIGINS=https://your-domain.vercel.app`).

**Important cloud hosting note:** YouTube frequently rate-limits or blocks `yt-dlp` requests from shared cloud data-center IPs. Test live playlist extraction on your deployed host early; if blocked, consider switching the `PlaylistExtractor` adapter to the official YouTube Data API v3.

---

## Privacy and Security

- **Local storage**: Roadmaps, progress, and theme preferences stay in your browser (`IndexedDB` / `localStorage`).
- **Third parties**: Submitted playlist titles and durations are sent to Google Gemini (`GEMINI_API_KEY`) and/or Groq (`GROQ_API_KEY`) when configured; optional sign-in is handled by Clerk.
- **Security controls**: Per-IP rate limiting (`5/min`) on `/api/roadmaps` and `/api/feedback`, `64 KB` request body cap, URL canonicalization (SSRF-safe), security headers (`nosniff`, `DENY`, `Referrer-Policy`, `Permissions-Policy`), and `/docs` disabled in production.
- See [SECURITY.md](./SECURITY.md) for vulnerability reporting and [docs/SECURITY.md](./docs/SECURITY.md) for the threat model and key-rotation runbook.

---

## Troubleshooting

| Issue | Likely Cause | Fix |
| :--- | :--- | :--- |
| `GROQ_API_KEY` / `GEMINI_API_KEY` `429` | Rate limit or invalid key | Add both `GEMINI_API_KEY` and `GROQ_API_KEY` for automatic fallback, or wait a few seconds and click **Retry** |
| CORS error in browser | Frontend origin missing from `CORS_ORIGINS` | Add your frontend origin (e.g., `http://localhost:5173` or Vercel URL) to `CORS_ORIGINS` |
| `BLOCKED_BY_YOUTUBE` / empty extraction | YouTube blocked cloud IP or playlist is private | Verify the playlist is public/unlisted; test extraction locally or swap in YouTube Data API v3 |
| `429 Too many requests` | Exceeded `5 req/min/IP` limit | Wait 60 seconds and retry |
| `ModuleNotFoundError: No module named 'app'` | Ran bare `pytest` instead of `python -m pytest` | Run `python -m pytest` from inside `backend/` |

---

## FAQ

- **Is it free?** Yes. It is open source under the MIT License.
- **Do I need an account?** No. Guests get full core functionality using browser storage.
- **Where is my progress stored?** In your browser's IndexedDB (or `localStorage` fallback). Cloud sync is not active.
- **Can AI-generated tasks be wrong?** Yes—they are generated from video titles and durations only. You can edit practice minutes or skip any item.
- **Is this affiliated with YouTube?** No. This is an independent project and is not affiliated with, endorsed by, or sponsored by YouTube or Google.

---

## Known Limitations

- `yt-dlp` extraction works only on public/unlisted playlists (not mixes, private, or deleted videos) and may be blocked on cloud IPs.
- Progress is stored per browser and does not sync across devices.
- `InMemoryJobStore` assumes a single backend process; job records expire after 1 hour.
- `POST /api/feedback` writes to `backend/data/feedback.jsonl`, which is ephemeral on serverless hosts like Vercel.
- Legal pages (`/privacy`, `/terms`) and `SECURITY.md` are marked as drafts needing review by a qualified lawyer before a commercial public launch.

---

## Roadmap

- Official **YouTube Data API v3** adapter behind `PlaylistExtractor`
- Optional **cloud sync** tied to authenticated user accounts
- Persistent database storage for feedback submissions
- Server-side Clerk JWT verification on user-scoped endpoints

---

## Contributing

1. Fork the repository and create a feature branch.
2. Run backend (`ruff check app tests && python -m pytest`) and frontend (`npm test && npm run build`) checks before opening a PR.
3. Use Conventional Commits (`feat:`, `fix:`, `docs:`, `chore:`).

---

## License and Author

Distributed under the [MIT License](./LICENSE).

Built by **Abhilakshya** ([@Abhilakkkkshya505](https://github.com/Abhilakkkkshya505)).

*Disclaimer: This project is not affiliated with, endorsed by, or sponsored by YouTube or Google.*
