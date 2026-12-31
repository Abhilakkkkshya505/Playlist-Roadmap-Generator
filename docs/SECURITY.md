# Security Architecture & Operations

## 1. Threat Model
- **Protected Assets**: `GROQ_API_KEY`, server CPU/yt-dlp availability, user feedback (`backend/data/feedback.jsonl`), and Clerk auth sessions.
- **Threats**: API quota exhaustion, DoS via oversized payloads or concurrent jobs, prompt injection in YouTube titles, and missing browser security headers.

## 2. Implemented Controls
- **Secrets**: `.env` is gitignored; `GROQ_API_KEY` is server-side only; git history scanned with 0 leaked keys.
- **Input Validation**: Playlist IDs parsed and canonicalized server-side (SSRF-safe); `CreateRoadmapRequest.url` bounded (`10..500` chars); request body capped at `64 KB`.
- **Rate Limiting**: Per-IP sliding-window rate limits on `POST /api/roadmaps` and `POST /api/feedback`.
- **AI Safety**: Untrusted video titles delimited in `<video_title>` tags; strict Pydantic schema validation on all outputs.
- **HTTP Headers**: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`; `/docs` and `/redoc` disabled when `ENV=production`.

## 3. Incident / Key Rotation Runbook
1. Immediately revoke the compromised key in the provider dashboard (Groq / Clerk).
2. Generate a new key and update `backend/.env` / `frontend/.env` (or hosting environment variables).
3. Review server logs for anomalous `429` / `401` / `POST /api/roadmaps` spikes.
