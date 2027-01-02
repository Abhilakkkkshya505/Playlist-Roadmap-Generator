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
  {
    route: '/youtube-playlist-planner',
    title: 'YouTube Playlist Planner — Free AI Study Schedule & Course Tracker',
    description:
      'Turn any YouTube playlist into a structured study plan with topic phases, practical assignments, and a day-by-day schedule. Free, no sign-up required.',
    bodyHtml: `
      <main>
        <h1>Turn Any YouTube Playlist Into a Study Plan</h1>
        <p>Paste any public or unlisted YouTube playlist URL to get topic phases, hands-on practice tasks, and an adaptive daily schedule.</p>
      </main>`,
  },
  {
    route: '/youtube-playlist-length-calculator',
    title: 'YouTube Playlist Length Calculator + Daily Study Schedule',
    description:
      'Calculate the exact duration of any YouTube playlist at 1x, 1.25x, 1.5x, or 2x speed and turn it into a day-by-day study schedule in seconds.',
    bodyHtml: `
      <main>
        <h1>YouTube Playlist Length Calculator &amp; Schedule Builder</h1>
        <p>See how long a YouTube course really takes at your playback speed and convert it into a realistic day-by-day study roadmap.</p>
      </main>`,
  },
  {
    route: '/youtube-playlist-to-course',
    title: 'YouTube Playlist to Course Converter (Free, No Login)',
    description:
      'Convert any YouTube playlist into a structured online course with modules, takeaways, coding/study assignments, and progress tracking.',
    bodyHtml: `
      <main>
        <h1>Convert Any YouTube Playlist Into a Real Course</h1>
        <p>Transform scattered YouTube tutorials into a structured, distraction-free course complete with modules, practical assignments, and progress tracking.</p>
      </main>`,
  },
  {
    route: '/programming-roadmap',
    title: 'Programming Roadmap Generator (Python, React, DSA) — Free',
    description:
      'Turn any coding YouTube playlist into a structured programming roadmap with phases, hands-on coding tasks, and a daily study schedule.',
    bodyHtml: `
      <main>
        <h1>Free Programming Roadmaps Built From Top YouTube Courses</h1>
        <p>Pick a language or paste any coding playlist URL to get topic phases, practical coding assignments, and a realistic daily schedule.</p>
      </main>`,
  },
  {
    route: '/python-roadmap',
    title: 'Python Roadmap Generator — Free YouTube Study Plan & Tasks',
    description:
      'Turn any Python YouTube course into a structured Python roadmap with phases, coding exercises, and a day-by-day study schedule.',
    bodyHtml: `
      <main>
        <h1>Python Roadmap Generator From YouTube Playlists</h1>
        <p>Master Python without getting stuck in tutorial hell. Paste a Python playlist URL to get structured phases, coding tasks, and a daily schedule.</p>
      </main>`,
  },
  {
    route: '/react-roadmap',
    title: 'React Roadmap Generator — Free YouTube Study Plan & Projects',
    description:
      'Convert any React.js YouTube playlist into a structured React roadmap with component/hook assignments and a daily study schedule.',
    bodyHtml: `
      <main>
        <h1>React Roadmap Generator From YouTube Courses</h1>
        <p>Learn React components, hooks, state, and routing with a structured daily schedule and hands-on coding tasks.</p>
      </main>`,
  },
  {
    route: '/dsa-roadmap',
    title: 'DSA Roadmap Generator — Structured YouTube Study Schedule',
    description:
      'Organize long Data Structures &amp; Algorithms YouTube playlists into a paced daily study roadmap with practice tasks and finish-date tracking.',
    bodyHtml: `
      <main>
        <h1>DSA Roadmap Generator for Long YouTube Playlists</h1>
        <p>Tackle 100+ video DSA playlists without burning out. Split long lectures across days, track progress, and hit your interview prep deadline.</p>
      </main>`,
  },
  {
    route: '/guides',
    title: 'Study Guides &amp; Roadmaps — Playlist Roadmap Generator',
    description:
      'Practical guides on finishing YouTube courses, escaping tutorial hell, and building effective study schedules.',
    bodyHtml: `
      <main>
        <h1>Study Guides</h1>
        <p>Actionable playbooks for finishing YouTube courses and building consistent study habits.</p>
      </main>`,
  },
  {
    route: '/guides/how-to-finish-youtube-playlist',
    title: 'How to Actually Finish a 50-Video YouTube Playlist (Without Quitting) — Playlist Roadmap Generator',
    description:
      'A practical, time-boxed system to turn long YouTube courses into daily study blocks with playback-speed math and active practice.',
    bodyHtml: `
      <main>
        <h1>How to Actually Finish a 50-Video YouTube Playlist (Without Quitting)</h1>
        <p>Calculate real time at your playback speed, split long videos across days, and practice after every video.</p>
      </main>`,
  },
  {
    route: '/guides/escape-tutorial-hell',
    title: 'How to Escape Tutorial Hell Using Practice Assignments — Playlist Roadmap Generator',
    description:
      'Why passive video watching creates an illusion of competence—and how Build, Debug, and Predict-Output tasks lock in what you learn.',
    bodyHtml: `
      <main>
        <h1>How to Escape Tutorial Hell Using Practice Assignments</h1>
        <p>Alternate between Build, Debug, Predict Output, and Explain tasks after every video.</p>
      </main>`,
  },
  {
    route: '/guides/notion-vs-playlist-roadmap',
    title: 'Notion Course Tracker vs Automated Playlist Roadmap Generator — Playlist Roadmap Generator',
    description:
      'An honest comparison between manual Notion playlist databases and automated YouTube playlist scheduling.',
    bodyHtml: `
      <main>
        <h1>Notion Course Tracker vs Automated Playlist Roadmap Generator</h1>
        <p>Compare manual Notion databases with automated playlist extraction, video splitting, and .ics calendar export.</p>
      </main>`,
  },
  {
    route: '/ai-study-planner',
    title: 'Free AI Study Planner for YouTube Courses &amp; Students',
    description:
      'Build a personalized AI study plan from any YouTube playlist. Get topic phases, practical assignments, and a daily schedule with zero sign-up.',
    bodyHtml: `
      <main>
        <h1>Free AI Study Planner With Hands-On Assignments</h1>
        <p>Turn passive video watching into an active study system with structured phases, rotating practice tasks, and an adaptive schedule.</p>
      </main>`,
  },
  {
    route: '/compare/syncstudy-alternative',
    title: 'SyncStudy Alternative — Free, Local-First YouTube Course Planner',
    description:
      'Looking for a free, open-source SyncStudy alternative with no login required? Compare Playlist Roadmap Generator vs SyncStudy.',
    bodyHtml: `
      <main>
        <h1>A Free, Local-First Alternative to SyncStudy</h1>
        <p>Get structured YouTube playlist phases, hands-on practice assignments, and adaptive daily scheduling without creating an account.</p>
      </main>`,
  },
  {
    route: '/compare/roadmap-sh-alternative',
    title: 'roadmap.sh Alternative With Video Schedules &amp; Daily Pacing',
    description:
      'Compare roadmap.sh with Playlist Roadmap Generator: turn real YouTube video courses into a scheduled, day-by-day study plan.',
    bodyHtml: `
      <main>
        <h1>A Scheduled, Video-First Alternative to roadmap.sh</h1>
        <p>Turn any YouTube course into a scheduled, day-by-day study plan with playback-speed math and practice assignments.</p>
      </main>`,
  },
  {
    route: '/playlist-roadmap-creator',
    title: 'Playlist Roadmap Creator: Turn YouTube Playlists into Study Plans',
    description:
      'Turn any YouTube learning playlist into a structured study plan with phases, practice tasks, and a daily schedule—free for students and self-learners, no account required.',
    bodyHtml: `
      <main>
        <h1>Playlist Roadmap Creator</h1>
        <p>Built for YouTube learning playlists (not music): paste a course link to get topic phases, practice tasks, and a day-by-day study schedule that adapts to your hours and playback speed.</p>
        <h2>How It Works in 3 Steps</h2>
        <ol><li>Paste your public or unlisted YouTube playlist (up to 300 videos).</li><li>Generate phases and hands-on practice assignments.</li><li>Set daily hours and playback speed (1x-2x), track locally in IndexedDB, or export to Google Calendar (.ics).</li></ol>
        <h2>Worked Example</h2>
        <p>A 37-video HTML &amp; CSS playlist (12 hours) at 1.25x speed is 9h 36m of video. Adding practice time at 1.5 hours/day gives roughly a 10-day finish date.</p>
        <p>Free, no account required, open source (MIT). Not affiliated with YouTube or Google.</p>
      </main>`,
  },
  {
    route: '/youtube-roadmap-generator',
    title: 'YouTube Roadmap Generator — Playlists &amp; Long Videos to Study Plans',
    description:
      'Turn any YouTube playlist or long tutorial video into a structured study roadmap with phases, practice tasks, and a daily schedule.',
    bodyHtml: `
      <main>
        <h1>YouTube Roadmap Generator for Playlists and Long Videos</h1>
        <p>Paste a YouTube playlist or long video link to get topic phases, practice tasks, and an adaptive daily plan.</p>
      </main>`,
  },
  {
    route: '/youtube-playlist-study-planner',
    title: 'YouTube Playlist Study Planner — Free Daily Schedule &amp; Tasks',
    description:
      'Plan how to finish any YouTube playlist around your daily hours and playback speed, with hands-on practice tasks and calendar export.',
    bodyHtml: `
      <main>
        <h1>YouTube Playlist Study Planner</h1>
        <p>Build a realistic day-by-day study plan with practice tasks and Google Calendar export.</p>
      </main>`,
  },
  {
    route: '/long-video-roadmap',
    title: 'Long Video Roadmap — Split 4-Hour YouTube Videos Into Daily Plans',
    description:
      'Split long YouTube lectures and crash courses into 10–30 minute study sections using chapters and timestamps, with a daily schedule.',
    bodyHtml: `
      <main>
        <h1>Turn One Long YouTube Video Into a Daily Study Roadmap</h1>
        <p>Split long videos into structured sections with timestamps, takeaways, and daily pacing.</p>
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
    .replace(
      /<link\s+rel="stylesheet"([^>]*)>/g,
      '<link rel="stylesheet"$1 media="print" onload="this.media=\'all\'">',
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
