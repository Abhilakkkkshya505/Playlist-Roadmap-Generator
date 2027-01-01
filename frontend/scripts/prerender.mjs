import fs from 'node:fs'
import path from 'node:path'

const DIST_DIR = path.resolve(process.cwd(), 'dist')
const BASE_URL = 'https://playlist-roadmap-generator.vercel.app'
const template = fs.readFileSync(path.join(DIST_DIR, 'index.html'), 'utf-8')

const ROUTES = [
  {
    route: '/',
    title: 'Playlist Roadmap Generator — Free YouTube Study Planner & AI Course Scheduler',
    description:
      'Turn any YouTube playlist into a structured study roadmap. Get topic phases, hands-on practice assignments, playback-speed scheduling, and calendar export—free, no login required.',
    bodyHtml: `
      <main>
        <h1>Finish the YouTube courses you start.</h1>
        <p>Paste any YouTube playlist link and get topic phases, practice tasks, and a live day-by-day schedule that adapts when life gets busy.</p>
        <p>Free · No sign-up required · Local-first privacy (IndexedDB) · Open Source (MIT)</p>
      </main>`,
  },
  {
    route: '/about',
    title: 'About — Playlist Roadmap Generator',
    description:
      'About Playlist Roadmap Generator, its open-source architecture, local-first privacy model, and creator Abhilakshya Kumar.',
    bodyHtml: `
      <main>
        <h1>About Playlist Roadmap Generator</h1>
        <p>Built by Abhilakshya Kumar. Turns public and unlisted YouTube playlists into structured study plans with topic phases, practical assignments, and an adaptive day-by-day schedule.</p>
      </main>`,
  },
  {
    route: '/faq',
    title: 'FAQ — Playlist Roadmap Generator',
    description:
      'Answers to common questions about YouTube playlist extraction, AI assignments, scheduling, privacy, and data deletion.',
    bodyHtml: `
      <main>
        <h1>Frequently Asked Questions</h1>
        <p>Learn how Playlist Roadmap Generator extracts playlists, schedules videos by playback speed, stores progress locally in IndexedDB, and handles AI-generated assignments.</p>
      </main>`,
  },
  {
    route: '/privacy',
    title: 'Privacy Policy — Playlist Roadmap Generator',
    description:
      'How Playlist Roadmap Generator handles local-first IndexedDB storage, AI processing, optional sign-in, and feedback data.',
    bodyHtml: `
      <main>
        <h1>Privacy Policy</h1>
        <p>All roadmaps, watched checkboxes, practice tasks, and settings are stored locally in your browser (IndexedDB).</p>
      </main>`,
  },
  {
    route: '/terms',
    title: 'Terms of Service — Playlist Roadmap Generator',
    description: 'Terms of Service for Playlist Roadmap Generator.',
    bodyHtml: `
      <main>
        <h1>Terms of Service</h1>
        <p>Terms of Service for Playlist Roadmap Generator, operated by Abhilakshya Kumar.</p>
      </main>`,
  },
  {
    route: '/app',
    title: 'Generate a Study Roadmap — Playlist Roadmap Generator',
    description:
      'Paste any public or unlisted YouTube playlist URL to generate topic phases, practice assignments, and a daily study schedule.',
    bodyHtml: `
      <main>
        <h1>Turn any YouTube playlist into a study roadmap</h1>
        <p>Paste a playlist URL to get topic phases, AI-generated takeaways, practice tasks, and a live day-by-day schedule.</p>
      </main>`,
  },
]

for (const item of ROUTES) {
  const canonical = `${BASE_URL}${item.route === '/' ? '/' : item.route}`
  let html = template
    .replace(/<title>.*?<\/title>/s, `<title>${item.title}</title>`)
    .replace(
      /<meta\s+name="description"[^>]*content="[^"]*"[^>]*\/>/s,
      `<meta name="description" content="${item.description}" />`,
    )
    .replace(
      /<link\s+rel="canonical"\s+href="[^"]*"\s*\/>/s,
      `<link rel="canonical" href="${canonical}" />`,
    )
    .replace(
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/>/s,
      `<meta property="og:title" content="${item.title}" />`,
    )
    .replace(
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/>/s,
      `<meta property="og:description" content="${item.description}" />`,
    )
    .replace(
      /<meta\s+property="og:url"\s+content="[^"]*"\s*\/>/s,
      `<meta property="og:url" content="${canonical}" />`,
    )
    .replace('<div id="root"></div>', `<div id="root">${item.bodyHtml.trim()}</div>`)

  const outPath =
    item.route === '/'
      ? path.join(DIST_DIR, 'index.html')
      : path.join(DIST_DIR, item.route.slice(1), 'index.html')

  fs.mkdirSync(path.dirname(outPath), { recursive: true })
  fs.writeFileSync(outPath, html, 'utf-8')
}

console.log(`Prerendered ${ROUTES.length} routes into dist/.`)
