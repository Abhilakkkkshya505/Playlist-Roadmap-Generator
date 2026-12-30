# Playlist Roadmap Generator

Turn any YouTube playlist into a structured study roadmap with topic phases, AI-generated takeaways and practice tasks, live day-by-day scheduling, and local progress tracking.

## Architecture

- **Frontend (`frontend/`)**: React 19, TypeScript (strict), Vite, Tailwind CSS v4, React Router, TanStack Query, Zustand.
  - `src/domain/`: Pure TypeScript scheduling engine (`computeSchedule`), zero framework/browser dependencies.
  - `src/storage/`: IndexedDB repository with versioned migrations and `localStorage` fallback.
  - `src/features/`: `import/`, `roadmap/`, `settings/`.
- **Backend (`backend/`)**: Python, FastAPI, Pydantic, `yt-dlp`, Groq API (`AIProvider` interface with `FakeAIProvider` for tests).
  - `POST /api/roadmaps` → `202 { jobId }`
  - `GET /api/jobs/{jobId}/events` → SSE progress stream
  - `GET /api/jobs/{jobId}` → job status, roadmap, and excluded videos
  - `GET /api/health` → health check

## Local Setup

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
npm run dev
```
Open `http://localhost:5173`.

## Testing
- **Backend**: `cd backend && pytest && ruff check app tests`
- **Frontend**: `cd frontend && npm test && npm run build`

## License
MIT
