# Phase 7 — 30 Growth Experiments (ICE Scored)

**Scoring:** Impact (1–5), Confidence (1–5), Effort (1–5). Priority = `(Impact × Confidence) / Effort`.

---

## 1. All 30 Experiments

| # | Experiment | Impact | Conf. | Effort | Score |
| --- | --- | --- | --- | --- | --- |
| 1 | Pre-warm top 15 Indian CS/DSA playlists in `playlist_cache` | 5 | 5 | 1 | **25.0** |
| 2 | Auto-submit sample playlist clicks from `/` → `/app?url=` | 5 | 4 | 1 | **20.0** |
| 3 | Share pre-made `.ics` + Share Plan link in 5 college clubs | 5 | 5 | 1 | **25.0** |
| 4 | Post student builder story on `r/Btechtards` | 5 | 4 | 1 | **20.0** |
| 5 | Post engineering story on `r/developersIndia` | 4 | 4 | 1 | **16.0** |
| 6 | 30s Reels/Shorts ("Stop quitting 50-video playlists") | 5 | 3 | 2 | **7.5** |
| 7 | Show HN launch | 5 | 3 | 2 | **7.5** |
| 8 | Product Hunt launch | 4 | 3 | 2 | **6.0** |
| 9 | Dev.to architecture post with canonical backlink | 3 | 4 | 2 | **6.0** |
| 10 | Outreach to 10 YouTube educators with ready-made Share Plan links | 5 | 3 | 2 | **7.5** |
| 11 | Add "Use this plan" banner on `/roadmap/:id` for shared links | 4 | 4 | 2 | **8.0** |
| 12 | `r/webdev` Showoff Saturday demo GIF | 4 | 3 | 1 | **12.0** |
| 13 | LinkedIn 45s demo video + student story | 4 | 4 | 2 | **8.0** |
| 14 | X `#buildinpublic` thread with 3 "wow" clips | 3 | 3 | 2 | **4.5** |
| 15 | Submit to AlternativeTo (SyncStudy, roadmap.sh) | 3 | 4 | 1 | **12.0** |
| 16 | Submit PRs to 3 GitHub `awesome-*` study/dev lists | 3 | 4 | 2 | **6.0** |
| 17 | Pitch 3 Indian student/dev newsletters | 4 | 3 | 2 | **6.0** |
| 18 | Add `/python-roadmap` pre-loaded 1-click starter playlists | 4 | 4 | 2 | **8.0** |
| 19 | Add `/dsa-roadmap` pre-loaded Striver/Babbar starter links | 5 | 4 | 2 | **10.0** |
| 20 | Prompt user to **Share Plan** right after 1st completed task | 4 | 3 | 1 | **12.0** |
| 21 | Add "Exam Sprint" preset (Finish in 7 days) on `/app` | 3 | 3 | 2 | **4.5** |
| 22 | Publish 3 more `/guides` articles (Exam Prep, `.ics` Export, 1.5x Speed) | 3 | 3 | 2 | **4.5** |
| 23 | Comment helpfully on 10 "how to finish playlist" Reddit threads | 3 | 4 | 2 | **6.0** |
| 24 | Offer tool to college hackathon/tech-fest Discord prep channels | 4 | 3 | 2 | **6.0** |
| 25 | Spend ₹500 on boosted Reel/Instagram story targeting CS students | 2 | 2 | 2 | **2.0** |
| 26 | Add Peerlist project showcase | 3 | 3 | 1 | **9.0** |
| 27 | Submit to Futurepedia / AI directories | 2 | 3 | 1 | **6.0** |
| 28 | Add "Copied!" visual confirmation on Share Plan / Copy Progress | 3 | 5 | 1 | **15.0** |
| 29 | Add `url_submitted` + `generation_succeeded` tracking in `HomePage.tsx` | 4 | 5 | 1 | **20.0** |
| 30 | Weekly Sunday retention check-in post in club groups | 3 | 3 | 2 | **4.5** |

---

## 2. Top 10 Experiments (Detailed)

1. **Pre-warm top 15 CS/DSA playlists in `playlist_cache` (Score 25.0)**
   - *Hypothesis:* Cutting load time from 45s → `<50ms` doubles `URL Submitted → Generation Succeeded`.
   - *Steps:* Import top 15 playlists (Striver, Babbar, Bro Code, Chai aur Code, FreeCodeCamp) once in prod.
   - *Metric:* `generation_succeeded` rate & `duration_ms`.
   - *Stop when:* All 15 are cached and returning in `<100ms`.

2. **Share pre-made Share Plan links in 5 college clubs (Score 25.0)**
   - *Hypothesis:* Ready-made plans for a course students are *already* taking convert at 25%+ activation.
   - *Steps:* Post Draft A with `?utm_source=college_club&utm_medium=group` in 5 clubs.
   - *Metric:* `first_completion` count per `utm_source=college_club`.
   - *Stop when:* `<5` activations across 5 clubs after 72h (switch angle to exam-backlog).

3. **Auto-submit sample playlist clicks (`/` → `/app?url=`) (Score 20.0)**
   - *Hypothesis:* Removing the extra click on `/app` increases sample-to-roadmap conversion by 30%+.
   - *Steps:* Pass `&auto=1` on sample buttons and auto-trigger `handleSubmit` once on mount.
   - *Metric:* `url_submitted` → `generation_succeeded`.
   - *Stop when:* If it causes accidental duplicate jobs.

4. **Post student story on `r/Btechtards` (Score 20.0)**
   - *Hypothesis:* Authentic student-built story drives 300–1,000+ targeted Indian CS visitors.
   - *Steps:* Post Draft B with `?utm_source=reddit&utm_medium=btechtards` and reply to every comment.
   - *Metric:* `first_completion` from `utm_source=reddit`.
   - *Stop when:* Post is removed by mods (respect rules, don't repost).

5. **Wire `url_submitted` & `generation_succeeded` in `HomePage.tsx` (Score 20.0)**
   - *Hypothesis:* Measuring exact generation drop-off reveals where users fail.
   - *Steps:* Add `trackEvent` in `HomePage.tsx` submit/done/fail handlers.
   - *Metric:* Funnel visibility in Vercel Analytics.
   - *Stop when:* Verified live in Vercel Analytics.

6. **Post on `r/developersIndia` (Score 16.0)**
   - *Hypothesis:* Engineering angle (FastAPI + Gemini + Supabase cache) resonates with Indian devs.
   - *Steps:* Post with architecture summary + `?utm_source=reddit&utm_medium=devsindia`.
   - *Metric:* Activated users + GitHub stars.
   - *Stop when:* After 48h if `<20` visitors.

7. **Add "Copied!" visual feedback on Share Plan (Score 15.0)**
   - *Hypothesis:* Clear visual confirmation increases repeat sharing.
   - *Steps:* Toggle button text to `"Copied!"` for 2s in `RoadmapPage.tsx`.
   - *Metric:* `share_clicked` rate.
   - *Stop when:* Shipped & verified.

8. **Submit to AlternativeTo (Score 12.0)**
   - *Hypothesis:* High-intent searchers looking for SyncStudy/roadmap.sh alternatives convert well.
   - *Steps:* Create listing under Productivity / Education.
   - *Metric:* Referral visitors.
   - *Stop when:* Listing approved.

9. **Showoff Saturday on `r/webdev` (Score 12.0)**
   - *Hypothesis:* Clean UI + 30s demo GIF drives developer traffic.
   - *Steps:* Post on Saturday with `?utm_source=reddit&utm_medium=webdev`.
   - *Metric:* `first_completion` from `webdev`.
   - *Stop when:* After 48h.

10. **Outreach to 10 YouTube educators (Score 7.5)**
    - *Hypothesis:* One creator pinning a Share Plan link drives recurring daily users.
    - *Steps:* Send Draft F with their exact playlist's Share Plan URL.
    - *Metric:* Replies / pinned links.
    - *Stop when:* `0` replies after 10 personalized messages.
