# Project Memory

## Status
- **Current Milestone:** Follow-up (Home, `/app`, Clerk sign-in, Legal pages, Feedback, Glass UI)
- **AI Provider:** Groq (`AIProvider` interface, OpenAI-compatible endpoint) + local deterministic fallback
- **Auth:** Clerk (`@clerk/clerk-react`, optional for guests)
- **Navigation:** `/` Home landing page → `/app` workspace → `/roadmap/:id`, plus `/faq`, `/privacy`, `/terms`, `/settings`, `*` (404)

## Structure
- `frontend/`: React + TypeScript + Vite + Tailwind CSS
- `backend/`: FastAPI + Pydantic + `yt-dlp`
- `shared/`: OpenAPI schema & generated TS types
- `docs/`: `SPEC.md`, `PROJECT_MEMORY.md`, `decisions/`
