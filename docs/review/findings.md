# Production Readiness Review — Findings

**Date:** 2 January 2027  
**Baseline:** Backend `pytest` (`20 passed`), Frontend `vitest` (`17 passed`), `npm run build` (`Prerendered 20 routes into dist/`).

---

## 1. Known Problems Check (All 6 Verified Fixed)

| # | Known Problem | Status | Evidence |
| --- | --- | --- | --- |
| 1 | Reloading a non-home route gives 404 on Vercel | **Fixed** | `vercel.json` has `filesystem` + SPA fallback `/(.*) -> /index.html` and 20 prerendered routes in `dist/`. |
| 2 | Day number strip shrinks as days grow | **Fixed** | `frontend/src/domain/dayPagination.ts` (`DAYS_PER_PAGE = 6`) + `RoadmapPage.tsx` pagination. |
| 3 | "Finish in 50 days" produces 54 days | **Fixed** | `frontend/src/domain/scheduler.test.ts` (`solveHoursPerDayForTarget` never exceeds 1, 7, 50, 365). |
| 4 | Day-by-day plan doesn't move from Day 6 to Days 7–12 | **Fixed** | `frontend/src/domain/dayPagination.test.ts` (`stepActiveDay` advances across page boundaries). |
| 5 | Practice tasks repeat a template with only title changed | **Fixed** | Redesigned `generate_roadmap()` + `YtDlpTranscriptProvider` + `QualityScore` + `GeminiAIProvider` (`3ea238c`, `104c18c`). |
| 6 | Legal pages contain placeholders / mismatch | **Fixed (with `DRAFT` banner)** | `PrivacyPage.tsx` & `TermsPage.tsx` have zero `[...]` placeholders; `DRAFT` banner remains until legal review. |

---

## 2. New Findings by Severity

### High
1. **Unauthenticated `POST /api/assignments/regenerate` cost/abuse risk**
   - **Evidence:** `backend/app/api/jobs.py` exposes `POST /api/assignments/regenerate` without per-IP rate limiting (unlike `/api/feedback` or `/api/roadmaps` job creation).
   - **Likely cause:** Added during assignment redesign without wiring the rate limiter.
   - **Proposed fix:** Add per-IP rate limiting on `/api/assignments/regenerate` and a daily AI call cap.

2. **Clerk bundle (`279.59 kB`) still loaded on guest-only routes**
   - **Evidence:** `vite build` outputs `clerk-BeWV4B6Q.js` (`279.59 kB` / `81.68 kB` gzip).
   - **Proposed fix:** Lazy-load Clerk auth UI only when `VITE_CLERK_PUBLISHABLE_KEY` is used on interactive routes.

### Medium
3. **UI emoji icons in `SettingsPage.tsx` instead of Lucide icons**
   - **Evidence:** `SettingsPage.tsx` lines 13–15 use `'👤'`, `'🎨'`, `'💾'` in `TABS`.
   - **Proposed fix:** Replace UI emoji with `lucide-react` icons (`User`, `Palette`, `Database`) with `aria-hidden="true"`.

4. **`DRAFT` banner on `/privacy` and `/terms`**
   - **Evidence:** `PrivacyPage.tsx` L11 and `TermsPage.tsx` L11.
   - **Proposed fix:** Remove after legal review; update `/privacy` if cookieless Vercel Analytics custom events are added.

### Low
5. **No automated E2E browser test for 360px / 768px / 1440px viewports**
   - **Evidence:** Only unit tests (`vitest`, `pytest`) exist in CI.
   - **Proposed fix:** Add a smoke Playwright check or manual viewport verification checklist.

---

## 3. Not Tested in This Audit
- Live screen-reader (NVDA/VoiceOver) pass.
- Live 360px / 768px / 1440px browser visual pass on all routes.
- Live load/stress testing against Vercel (prohibited by rules).
