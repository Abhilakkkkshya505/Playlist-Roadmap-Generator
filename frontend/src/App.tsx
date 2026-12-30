import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

const queryClient = new QueryClient()

function Home() {
  return (
    <div className="flex min-h-screen">
      <aside className="w-64 shrink-0 border-r border-[var(--border)] bg-[var(--sidebar-bg)] p-4">
        <button className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm font-semibold">
          + New Playlist
        </button>
      </aside>
      <main className="flex-1 p-8">
        <h1 className="text-2xl font-bold">Playlist Roadmap Generator</h1>
        <p className="mt-2 text-sm text-[var(--muted)]">
          Paste a YouTube playlist URL to generate your study roadmap.
        </p>
      </main>
    </div>
  )
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  )
}
