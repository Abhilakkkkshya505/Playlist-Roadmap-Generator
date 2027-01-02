# Phase 6 — 4-Week Content & Launch Playbook

**Constraints:** 5–6 hrs/week · ₹500 budget · Solo CS student · Multiple college clubs & groups  
**Window:** 2 Jan – 31 Jan 2027 (29 days)

---

## 1. Channel Estimates (29-Day Realistic Forecast)

*(Estimates assume 5–6 hrs/week, ₹0–₹500 spend, and pre-warmed sample playlists in `playlist_cache`.)*

| Channel | Time / Wk | Visitors (Low / Exp / High) | Activated Users (Low / Exp / High) |
| --- | --- | --- | --- |
| **College Clubs & Telegram/WhatsApp Groups** | 1.5h | 120 / 350 / 800 | 35 / 110 / 260 |
| **Reddit (`r/Btechtards`, `r/developersIndia`, `r/webdev`)** | 1.0h | 150 / 500 / 1,500 | 25 / 90 / 280 |
| **Short Video (Reels / Shorts / LinkedIn)** | 1.5h | 200 / 800 / 3,000 | 20 / 85 / 320 |
| **Show HN + Product Hunt + Dev.to** | 1.0h | 150 / 450 / 1,800 | 20 / 70 / 250 |
| **Organic Search (GSC just submitted)** | 0.5h | 10 / 40 / 120 | 3 / 12 / 35 |
| **Total (29 Days)** | **5.5h/wk** | **630 / 2,140 / 7,220** | **103 / 367 / 1,145** |

---

## 2. 4-Week Calendar (5–6 Hours/Week)

- **Week 1 (Clubs + Pre-Warm + Reddit):** Pre-warm top 10 playlists in `playlist_cache`; post in 3 college clubs/groups with UTM links; post student story on `r/Btechtards` + `r/developersIndia`; record 2 short videos.
- **Week 2 (Showoff + Dev.to + LinkedIn):** Post on `r/webdev` (Showoff Saturday); publish Dev.to engineering article; post 45s demo on LinkedIn & X; record 3 short videos.
- **Week 3 (Show HN + Product Hunt + Creators):** Launch on Product Hunt & Show HN; message 10 YouTube educators; record 3 short videos.
- **Week 4 (Double Down + Newsletter):** Drop lowest-converting channel, double down on top 2 UTM sources; pitch 3 student/dev newsletters; record 2 short videos.

---

## 3. Ready-to-Edit Drafts

### A. College Club / WhatsApp / Telegram Message
> Hey everyone — I'm a student here and kept quitting 50-video YouTube DSA/coding playlists halfway, so I built a free tool for myself: **Playlist Roadmap Generator**.
>
> Paste any YouTube playlist link and it splits it into phases, gives practice tasks per video, and builds a day-by-day schedule (with Google Calendar `.ics` export). No login needed.
>
> Here's a ready-made link with UTM so you can try it in 10 seconds:
> `https://playlist-roadmap-generator.vercel.app/?utm_source=college_club&utm_medium=group`
>
> Would love honest feedback if anything breaks!

### B. Reddit (`r/Btechtards` / `r/developersIndia`)
**Title:** *I got tired of quitting 100-video YouTube playlists, so I built a free study roadmap & schedule generator (student project)*  
**Body:**
> I'm a CS student and like most people here, I had 6+ saved YouTube playlists (DSA, Python, Web Dev) that I never finished. Watching without a finish date or practice tasks made it too easy to drop off.
>
> So I built **Playlist Roadmap Generator** (free, open-source, no sign-up):
> - Paste any public/unlisted YouTube playlist (up to 300 videos)
> - Groups videos into topic phases + generates hands-on practice tasks (Build / Debug / Predict Output)
> - Schedules everything into your daily hour budget at `1x–2x` speed (splits long 2h+ lectures across days)
> - Exports to Google Calendar (`.ics`) or CSV; progress stays local in IndexedDB
>
> Link: `https://playlist-roadmap-generator.vercel.app/?utm_source=reddit&utm_medium=post`  
> Repo: `https://github.com/Abhilakkkkshya505/Playlist-Roadmap-Generator`
>
> Still a solo student project—let me know what breaks or what feature would help you finish your current playlist.

### C. X / LinkedIn Launch Post
> Most of us don't fail YouTube courses because the videos are bad—we fail because there's no schedule and no practice.
>
> I'm a student who built **Playlist Roadmap Generator** (free, no login):
> 1. Paste any YouTube playlist
> 2. Get topic phases + real practice tasks
> 3. Solve your finish date at 1.25x–2x speed & export to Google Calendar
>
> Try it here: `https://playlist-roadmap-generator.vercel.app/?utm_source=linkedin&utm_medium=post`

### D. Show HN Draft
**Title:** *Show HN: Turn any YouTube playlist into a scheduled study roadmap (FastAPI + Gemini + React)*  
**Text:**
> Hi HN, I'm a student and built Playlist Roadmap Generator to solve my own problem of abandoning long technical YouTube playlists.
>
> It extracts playlist metadata via `yt-dlp`, caches roadmaps in Supabase Postgres, uses Gemini (with Groq fallback) to group videos into phases and generate rotating practice tasks (Build, Debug, Predict Output, Explain), and packs them into a daily schedule that splits long lectures across days and exports `.ics`. Progress is local-first in IndexedDB (no account required).
>
> Live: `https://playlist-roadmap-generator.vercel.app/?utm_source=hn&utm_medium=showhn`  
> Code (MIT): `https://github.com/Abhilakkkkshya505/Playlist-Roadmap-Generator`

### E. Product Hunt & Dev.to Outlines
- **Product Hunt:** Tagline: *"Turn any YouTube playlist into a daily study roadmap"* · 45s screen recording showing URL paste → Finish-in-Days slider → `.ics` export.
- **Dev.to:** Title: *"How I Built a Free YouTube Playlist Study Planner With FastAPI, Gemini & Local-First IndexedDB"* (include architecture diagram + `playlist_cache` lesson).

### F. Creator / Club / Newsletter Outreach
> Hi [Name], I'm a CS student and big fan of your [Playlist Name] series. Students in our clubs often struggle to pace long playlists, so I built a free, no-login tool that turns any YouTube playlist into a day-by-day study schedule with practice tasks. If you ever want to share a ready-made study plan link in your pinned comment or Discord, here's one for your playlist: `[Share Plan URL]`. No worries at all if not—thanks for making great free courses!

---

## 4. 10 Short Video Scripts (25–40s Reels / Shorts)

1. **"Stop quitting 50-video playlists"** — Hook: *"Why you quit every YouTube coding course at video 6."* → Shot: Paste URL → Show 14-day schedule → CTA: Link in bio.
2. **"Notion vs 10 seconds"** — Hook: *"Stop spending 1 hour copying YouTube titles into Notion."* → Shot: Paste URL → Instant phases.
3. **"The 1.5x speed trick"** — Hook: *"How long does a 20-hour playlist really take at 1.5x?"* → Shot: Toggle speed → Watch finish date drop.
4. **"Escape tutorial hell"** — Hook: *"Watching videos ≠ learning. Do this after every video."* → Shot: Expand `▼ Assignments` → Show Debug task.
5. **"Google Calendar in 3 seconds"** — Hook: *"Put your entire YouTube course into Google Calendar."* → Shot: Click Export `.ics`.
6. **"How I built this as a student"** — Hook: *"I built a free AI study planner with ₹0."* → Shot: Quick UI tour.
7. **"Split 3-hour one-shots"** — Hook: *"3-hour lecture? Split it across 3 days automatically."* → Shot: Show split entry.
8. **"No login, no paywall"** — Hook: *"A study planner that doesn't ask for your email."* → Shot: Open `/app` → Generate.
9. **"Exam backlog killer"** — Hook: *"10 days before exams and 40 lectures left?"* → Shot: Set Finish in 10 days.
10. **"Share with your study group"** — Hook: *"Send your friend a 1-click study plan."* → Shot: Click **Share Plan** → Paste in WhatsApp.

---

## 5. Today's 3 Actions
1. **Pre-warm** the 3 sample playlists (`HTML & CSS`, `Python`, `C++ DSA`) on `https://playlist-roadmap-generator.vercel.app/app` so they're cached in Supabase (`<50ms` for every visitor).
2. **Post** Draft A (with `?utm_source=college_club`) in your **1st college club/group**.
3. **Record** Short Video #1 (30s screen recording) and post on LinkedIn + Reels/Shorts.
