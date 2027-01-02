# Step 2 — Automated Growth Plan & 60-Minute Setup Checklist

**Constraints:** 1× 60-min setup · 15 min/week approval · ₹0 spend · Solo student

---

## 1. One Audience
**Indian college CS/engineering students (1st–3rd year) & self-taught devs** tackling long YouTube coding/DSA playlists.

---

## 2. What Can & Cannot Be Automated

| Channel / Task | Automated? | How (Official / Safe) | Cost |
| --- | --- | --- | --- |
| **Uptime & AI Health Monitoring** | **Yes** | GitHub Actions cron every 6h pinging `/api/health` & `/` | ₹0 |
| **Dev.to & Hashnode Publishing** | **Yes (after approval)** | Official Dev.to REST API (`DEVTO_API_KEY`) & Hashnode GraphQL API (`HASHNODE_TOKEN`) | ₹0 |
| **X / LinkedIn / Instagram** | **Optional** | Official OAuth or Buffer Free tier (3 channels); otherwise copy-paste in 2 min/wk | ₹0 |
| **SEO / Sitemap / Prerender** | **Yes** | `npm run build` (`prerender.mjs`) on every push to `main` | ₹0 |
| **Reddit / Show HN / Product Hunt / Clubs** | **No (manual only)** | **At most 2 ready-to-paste posts/week** for you | ₹0 |

---

## 3. Expected 29-Day Results (15 min/wk + Automation)

| Channel | Visitors (Low / Exp / High) | Activated Users (Low / Exp / High) |
| --- | --- | --- |
| **2 Manual Posts/Wk (Clubs + Reddit)** | 250 / 750 / 2,000 | 55 / 170 / 480 |
| **Automated Dev.to / Hashnode + SEO** | 60 / 200 / 600 | 10 / 35 / 100 |
| **Share Plan Viral Loop** | 40 / 150 / 500 | 15 / 55 / 180 |
| **Total** | **350 / 1,100 / 3,100** | **80 / 260 / 760** |

---

## 4. Your One 60-Minute Setup Checklist

1. **GitHub Actions Secrets** (`Repo → Settings → Secrets and variables → Actions`):
   - `DEVTO_API_KEY` (from `dev.to/settings/extensions` → Generate API Key) — *optional, for auto-publishing approved articles*.
   - `HASHNODE_TOKEN` (from `hashnode.com/settings/developer`) — *optional*.
2. **Revocation & Kill Switch:**
   - **One-click kill switch:** `Repo → Actions → Weekly Growth & Health → Disable workflow` stops all automation immediately.
   - **Revoke access:** Delete the secret in GitHub Settings or revoke the token in Dev.to / Hashnode settings.
