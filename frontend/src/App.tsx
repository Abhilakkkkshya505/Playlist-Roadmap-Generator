import { Suspense, lazy } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Analytics } from '@vercel/analytics/react'
import { Layout } from './app/Layout'

const LandingPage = lazy(() => import('./features/marketing/LandingPage').then((m) => ({ default: m.LandingPage })))
const HomePage = lazy(() => import('./features/import/HomePage').then((m) => ({ default: m.HomePage })))
const RoadmapPage = lazy(() => import('./features/roadmap/RoadmapPage').then((m) => ({ default: m.RoadmapPage })))
const SettingsPage = lazy(() => import('./features/settings/SettingsPage').then((m) => ({ default: m.SettingsPage })))
const FaqPage = lazy(() => import('./features/legal/FaqPage').then((m) => ({ default: m.FaqPage })))
const AboutPage = lazy(() => import('./features/legal/AboutPage').then((m) => ({ default: m.AboutPage })))
const PrivacyPage = lazy(() => import('./features/legal/PrivacyPage').then((m) => ({ default: m.PrivacyPage })))
const TermsPage = lazy(() => import('./features/legal/TermsPage').then((m) => ({ default: m.TermsPage })))
const NotFoundPage = lazy(() => import('./features/legal/NotFoundPage').then((m) => ({ default: m.NotFoundPage })))
const SeoLandingPage = lazy(() => import('./features/marketing/SeoLandingPage').then((m) => ({ default: m.SeoLandingPage })))
const GuidesIndexPage = lazy(() => import('./features/marketing/GuidesPage').then((m) => ({ default: m.GuidesIndexPage })))
const GuideDetailPage = lazy(() => import('./features/marketing/GuidesPage').then((m) => ({ default: m.GuideDetailPage })))
const PlaylistRoadmapCreatorPage = lazy(() => import('./features/marketing/PlaylistRoadmapCreatorPage').then((m) => ({ default: m.PlaylistRoadmapCreatorPage })))
import { SEO_LANDING_PAGES } from './features/marketing/seoPages'

const queryClient = new QueryClient()

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Suspense fallback={<div className="flex min-h-screen items-center justify-center text-xs text-[var(--muted)]">Loading...</div>}>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/faq" element={<FaqPage />} />
            <Route path="/privacy" element={<PrivacyPage />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="/guides" element={<GuidesIndexPage />} />
            <Route path="/guides/:slug" element={<GuideDetailPage />} />
            <Route path="/playlist-roadmap-creator" element={<PlaylistRoadmapCreatorPage />} />
            {SEO_LANDING_PAGES.map((cfg) => (
              <Route key={cfg.path} path={cfg.path} element={<SeoLandingPage config={cfg} />} />
            ))}
            <Route path="/app" element={<Layout><HomePage /></Layout>} />
            <Route path="/roadmap/:id" element={<Layout><RoadmapPage /></Layout>} />
            <Route path="/settings" element={<Layout><SettingsPage /></Layout>} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
      <Analytics />
    </QueryClientProvider>
  )
}
