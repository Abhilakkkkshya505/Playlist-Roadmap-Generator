APPROVED: true
# How I Built a Free YouTube Playlist Study Planner With FastAPI, Gemini, and Local-First IndexedDB

I am a CS student, and like most self-taught learners, I kept bookmarking 50–100 video YouTube playlists (DSA, Python, Web Dev) and quitting around video 6.

YouTube is great for discovery, but terrible as a course container: there is no finish date, no daily hour budget, no practice checkpoints, and the sidebar is designed to distract you.

So I built **Playlist Roadmap Generator** — a free, open-source, no-login tool that turns any public or unlisted YouTube playlist into a structured study roadmap:

- **Live:** https://playlist-roadmap-generator.vercel.app/?utm_source=devto&utm_medium=article
- **Source (MIT):** https://github.com/Abhilakkkkshya505/Playlist-Roadmap-Generator

## What It Does

1. **Extracts playlist metadata** (up to 300 videos) via `yt-dlp` without requiring Google OAuth.
2. **Generates topic phases and hands-on assignments** using `gemini-3.5-flash-lite` (with Groq fallback and quality scoring) — rotating across `Build`, `Debug`, `Predict Output`, `Explain`, and `Refactor` tasks.
3. **Caches popular playlists in Supabase Postgres** (`playlist_cache`), so repeat imports load in `<50ms` with zero AI calls.
4. **Schedules around your life:** Pick your daily hours and playback speed (`1x–2x`), split long 2-hour+ lectures across days automatically, and export to **Google Calendar (`.ics`)** or **CSV**.
5. **Local-first privacy:** All progress and settings stay in your browser's **IndexedDB** — no account required.

## Try It & Share Feedback

Paste any YouTube playlist URL at https://playlist-roadmap-generator.vercel.app/?utm_source=devto&utm_medium=article — I would love honest feedback from other developers and students!
