import fs from 'node:fs'
import path from 'node:path'

const args = process.argv.slice(2)
const isPublish = args.includes('--publish')
const fileArg = args.find((a) => !a.startsWith('--')) ?? 'docs/growth/queue/week-1.md'
const fullPath = path.resolve(process.cwd(), fileArg)

if (!fs.existsSync(fullPath)) {
  console.log(`No queue file found at ${fileArg}. Skipping.`)
  process.exit(0)
}

const raw = fs.readFileSync(fullPath, 'utf-8')
const approved = /^APPROVED:\s*true/im.test(raw)
if (!approved) {
  console.log(`Queue file ${fileArg} is not marked "APPROVED: true". Nothing published.`)
  process.exit(0)
}

const titleMatch = raw.match(/^#\s+(.+)$/m)
const title = titleMatch ? titleMatch[1].trim() : 'Playlist Roadmap Generator Update'

if (!isPublish) {
  console.log(`[DRY RUN] Would publish "${title}" from ${fileArg} to Dev.to.`)
  process.exit(0)
}

const apiKey = process.env.DEVTO_API_KEY
if (!apiKey) {
  console.error('DEVTO_API_KEY is not set. Aborting.')
  process.exit(1)
}

const res = await fetch('https://dev.to/api/articles', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'api-key': apiKey,
  },
  body: JSON.stringify({
    article: {
      title,
      published: true,
      body_markdown: raw.replace(/^APPROVED:\s*true\s*\r?\n/im, ''),
      tags: ['webdev', 'productivity', 'opensource', 'youtube'],
    },
  }),
})

if (!res.ok) {
  console.error(`Dev.to publish failed: HTTP ${res.status} ${await res.text()}`)
  process.exit(1)
}

const data = await res.json()
console.log(`Published to Dev.to: ${data.url}`)
