<div align="center">

# ▶ Playlist Roadmap Generator

**Turn any YouTube playlist into a structured, day-by-day study roadmap.**

[![License: MIT](https://img.shields.io/badge/License-MIT-2563eb.svg?style=for-the-badge)](./LICENSE)
[![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)](./backend)
[![React](https://img.shields.io/badge/Frontend-React_19_+_TS-61DAFB?style=for-the-badge&logo=react&logoColor=black)](./frontend)
[![Tailwind CSS](https://img.shields.io/badge/Style-Tailwind_v4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](./frontend)
[![CI](https://img.shields.io/badge/CI-GitHub_Actions-2088FF?style=for-the-badge&logo=github-actions&logoColor=white)](./.github/workflows/ci.yml)

</div>

---

## 📸 Preview

| Roadmap Overview | Day-by-Day & Calendar Plan |
| :---: | :---: |
| ![Roadmap Overview](./docs/screenshots/roadmap-overview.jpg) | ![Day-by-Day Plan](./docs/screenshots/day-by-day-plan.jpg) |

---

## ✨ Why This Exists

Long YouTube courses are easy to start and hard to finish. A raw playlist only shows a list of titles—it doesn't tell you **which phase you're in**, **what to practice**, or **when you'll finish**.

**Playlist Roadmap Generator** solves this by turning any public/unlisted YouTube playlist into an interactive study workspace:
- **ChatGPT/Gemini-style Sidebar**: Switch between multiple saved roadmaps, start a `+ New Playlist`, or manage settings.
- **Topic Phases**: Videos grouped into contiguous learning phases with summaries and objectives.
- **AI Takeaways & Practice Tasks**: One-sentence takeaway + concrete practice task + editable time estimate per video.
- **Live Scheduling Engine**: Pure TypeScript scheduler (`< 50ms` for 300+ videos) with:
  - `Hours a day` (`1h`–`6h`) and `Playback speed` (`1×`–`2×`) toggles
  - **Finish in (days)** target input that auto-calculates daily hours
  - **Normal** (day cards with `← Prev` / `Next day →`) and **Calendar** (7-column grid) views
  - Automatic video splitting across days (`(from Xm)`) and in-place completion (`☑`)
- **Local-First Persistence**: Stored in **IndexedDB** (with `localStorage` fallback) + **JSON Backup Export/Import**.
- **Light & Dark Themes**: Top-right `☀ Light / ☾ Dark` toggle with a crisp dot-grid light mode.
- **Optional Clerk Auth**: Drop-in Sign in / UserButton support via `VITE_CLERK_PUBLISHABLE_KEY`.

---

## 🗺️ System Architecture

```mermaid
flowchart LR
    U[User Browser] -->|React + Zustand + IndexedDB| FE[Frontend · Vite + TS]
    FE -->|POST /api/roadmaps| API[FastAPI Backend]
    FE -->|SSE /api/jobs/:id/events| API
    API --> EXT[yt-dlp Flat Extractor]
    API --> AI[AIProvider · Groq / Fallback]
    EXT -->|Titles, URLs, Durations| GEN[Two-Stage Roadmap Generator]
    AI -->|Phases + Tasks| GEN
    GEN -->|Validated Roadmap JSON| FE
```

---

## ⚙️ Two-Stage AI & Scheduling Flow

```mermaid
sequenceDiagram
    participant User
    participant Backend as FastAPI + yt-dlp
    participant AI as AIProvider (Groq / Local)
    participant Scheduler as Pure TS Scheduler

    User->>Backend: POST /api/roadmaps { url }
    Backend-->>User: 202 { jobId } + SSE progress
    Backend->>Backend: Extract playlist metadata (flat)
    Backend->>AI: Stage 1 · Group videos into contiguous phases
    Backend->>AI: Stage 2 · Batched takeaways & practice tasks
    Backend-->>User: Validated Roadmap JSON
    User->>Scheduler: Change hours/day, target days, speed, or tick items
    Scheduler-->>User: Instant <50ms Day-by-Day & Calendar plan
```

---

## 📁 Repository Structure

```text
├── frontend/
│   ├── src/
│   │   ├── app/          # Layout, Zustand store, routing
│   │   ├── domain/       # Pure TS scheduler & types (zero React/DOM deps)
│   │   ├── features/     # import/ (Home), roadmap/ (RoadmapPage), settings/
│   │   └── storage/      # IndexedDB repository & backup validation
├── backend/
│   ├── app/
│   │   ├── api/          # FastAPI routes, SSE stream, InMemoryJobStore
│   │   ├── extraction/   # URL parser & yt-dlp flat-playlist adapter
│   │   ├── ai/           # AIProvider protocol, GroqAIProvider, FakeAIProvider
│   │   └── roadmap/      # Two-stage generator & invariant validation
│   └── tests/            # pytest unit & API integration tests
├── docs/                 # SPEC.md, PROJECT_MEMORY.md, screenshots/
└── .github/workflows/    # GitHub Actions CI (ruff, pytest, vitest, vite build)
```

---

## 🔌 API Reference

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/roadmaps` | Start roadmap generation (`202 { jobId }`) |
| `GET` | `/api/jobs/{jobId}/events` | Server-Sent Events (SSE) progress stream |
| `GET` | `/api/jobs/{jobId}` | Fetch job status, roadmap, and excluded videos |
| `GET` | `/api/health` | Health check |

---

## 🚀 Local Setup

### 1. Backend
```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env  # Add your GROQ_API_KEY
uvicorn app.main:app --reload
```

### 2. Frontend
```bash
cd frontend
npm install
cp .env.example .env  # Optional: add VITE_CLERK_PUBLISHABLE_KEY
npm run dev
```
Open `http://localhost:5173`.

---

## 🧪 Testing & CI

```bash
# Backend
cd backend && pytest && ruff check app tests

# Frontend
cd frontend && npm test && npm run build
```

Every push to `main` runs `ruff`, `pytest`, `vitest`, and `tsc -b && vite build` via [ci.yml](./.github/workflows/ci.yml).

---

## 📄 License

Distributed under the **MIT License**. See [LICENSE](./LICENSE) for details.
