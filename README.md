<div align="center">

# ▶ Playlist Roadmap Generator

**Turn any YouTube playlist into a structured, day-by-day study roadmap.**

[![License: MIT](https://img.shields.io/badge/License-MIT-2563eb.svg?style=for-the-badge)](./LICENSE)
[![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)](./backend)
[![React](https://img.shields.io/badge/Frontend-React_19_+_TS-61DAFB?style=for-the-badge&logo=react&logoColor=black)](./frontend)
[![Tailwind CSS](https://img.shields.io/badge/Style-Tailwind_v4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](./frontend)

</div>

---

## ✨ What It Does

Long YouTube courses are easy to start and hard to finish. Paste a playlist URL and get:
- **Topic Phases** with summaries and learning objectives
- **Takeaways & Practice Tasks** for every video
- **Live Day-by-Day & Calendar Schedule** that adapts to your hours/day, target days, and playback speed (`1×`–`2×`)
- **ChatGPT/Gemini-style Sidebar** to switch between multiple saved roadmaps
- **Local-First Persistence** (IndexedDB + JSON backup/restore) with optional **Clerk Auth** and **Light / Dark** themes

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
    Backend->>Backend: Extract playlist metadata
    Backend->>AI: Stage 1 · Group videos into phases
    Backend->>AI: Stage 2 · Batched takeaways & tasks
    Backend-->>User: Validated Roadmap JSON
    User->>Scheduler: Change hours/day, speed, or tick items
    Scheduler-->>User: Instant <50ms Day-by-Day & Calendar plan
```

---

## 🔌 API Endpoints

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

## 🧪 Testing

```bash
# Backend
cd backend && pytest && ruff check app tests

# Frontend
cd frontend && npm test && npm run build
```

---

## 📄 License

Distributed under the **MIT License**. See [LICENSE](./LICENSE) for details.
