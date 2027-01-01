import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Analytics } from '@vercel/analytics/react'
import { Layout } from './app/Layout'
import { HomePage } from './features/import/HomePage'
import { RoadmapPage } from './features/roadmap/RoadmapPage'
import { SettingsPage } from './features/settings/SettingsPage'
import { LandingPage } from './features/marketing/LandingPage'
import { FaqPage } from './features/legal/FaqPage'
import { PrivacyPage } from './features/legal/PrivacyPage'
import { TermsPage } from './features/legal/TermsPage'
import { NotFoundPage } from './features/legal/NotFoundPage'

const queryClient = new QueryClient()

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/faq" element={<FaqPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/app" element={<Layout><HomePage /></Layout>} />
          <Route path="/roadmap/:id" element={<Layout><RoadmapPage /></Layout>} />
          <Route path="/settings" element={<Layout><SettingsPage /></Layout>} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
      <Analytics />
    </QueryClientProvider>
  )
}
