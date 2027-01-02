export interface SeoLandingConfig {
  path: string
  breadcrumb: string
  title: string
  description: string
  h1: string
  subtitle: string
  steps: { title: string; body: string }[]
  faqs: { q: string; a: string }[]
  related: { label: string; to: string }[]
}

export const SEO_LANDING_PAGES: SeoLandingConfig[] = [
  {
    path: '/youtube-playlist-planner',
    breadcrumb: 'YouTube Playlist Planner',
    title: 'YouTube Playlist Planner — Free AI Study Schedule & Course Tracker',
    description:
      'Turn any YouTube playlist into a structured study plan with topic phases, practical assignments, and a day-by-day schedule. Free, no sign-up required.',
    h1: 'Turn Any YouTube Playlist Into a Study Plan',
    subtitle:
      'Stop watching random videos without a plan. Paste any public or unlisted YouTube playlist URL to get topic phases, hands-on practice tasks, and an adaptive daily schedule.',
    steps: [
      { title: '1. Paste playlist URL', body: 'Supports public and unlisted YouTube playlists up to 300 videos.' },
      { title: '2. Get phases & tasks', body: 'AI groups videos into logical phases and generates transcript-grounded assignments.' },
      { title: '3. Follow your daily plan', body: 'Set your hours/day and playback speed (1x–2x), then export to .ics or CSV.' },
    ],
    faqs: [
      {
        q: 'How is this different from a YouTube Watch Later list?',
        a: 'Watch Later has no phases, no practice assignments, no daily time-boxing, and no completion date. Playlist Roadmap Generator builds a structured syllabus and adaptive schedule.',
      },
      {
        q: 'Do I need to create an account?',
        a: 'No. All roadmaps and progress are stored locally in your browser (IndexedDB) with JSON backup export.',
      },
      {
        q: 'What happens if I miss a study day?',
        a: 'Completed items stay checked off and remaining videos stay scheduled around your daily hour budget.',
      },
    ],
    related: [
      { label: 'YouTube Playlist Length Calculator', to: '/youtube-playlist-length-calculator' },
      { label: 'YouTube Playlist to Course Converter', to: '/youtube-playlist-to-course' },
      { label: 'FAQ', to: '/faq' },
    ],
  },
  {
    path: '/youtube-playlist-length-calculator',
    breadcrumb: 'Playlist Length Calculator',
    title: 'YouTube Playlist Length Calculator + Daily Study Schedule',
    description:
      'Calculate the exact duration of any YouTube playlist at 1x, 1.25x, 1.5x, or 2x speed and turn it into a day-by-day study schedule in seconds.',
    h1: 'YouTube Playlist Length Calculator & Schedule Builder',
    subtitle:
      'See how long a YouTube course really takes at your playback speed—and immediately convert that total runtime into a realistic day-by-day study roadmap.',
    steps: [
      { title: '1. Extract durations', body: 'We fetch every public/unlisted video duration in the playlist automatically.' },
      { title: '2. Adjust playback speed', body: 'Compare total study time at 1x, 1.25x, 1.5x, 1.75x, or 2x speed.' },
      { title: '3. Solve your finish date', body: 'Pick hours/day or a target finish-in-days count to generate your calendar.' },
    ],
    faqs: [
      {
        q: 'Does it include practice time in the total duration?',
        a: 'Yes. Each video includes estimated practice assignment minutes alongside video watch time.',
      },
      {
        q: 'What if a single video is longer than my daily study budget?',
        a: 'The scheduler automatically splits long videos across multiple days so your daily plan stays realistic.',
      },
      {
        q: 'Are YouTube Mixes supported?',
        a: 'No. Auto-generated YouTube Mixes (RD...) are excluded, as are private or deleted videos.',
      },
    ],
    related: [
      { label: 'YouTube Playlist Planner', to: '/youtube-playlist-planner' },
      { label: 'YouTube Playlist to Course Converter', to: '/youtube-playlist-to-course' },
      { label: 'About', to: '/about' },
    ],
  },
  {
    path: '/youtube-playlist-to-course',
    breadcrumb: 'Playlist to Course',
    title: 'YouTube Playlist to Course Converter (Free, No Login)',
    description:
      'Convert any YouTube playlist into a structured online course with modules, takeaways, coding/study assignments, and progress tracking.',
    h1: 'Convert Any YouTube Playlist Into a Real Course',
    subtitle:
      'Transform scattered YouTube tutorials into a structured, distraction-free course complete with modules, practical assignments, and progress tracking.',
    steps: [
      { title: '1. Import any playlist', body: 'Paste a YouTube playlist link—no extensions or Google OAuth required.' },
      { title: '2. Practice what you watch', body: 'Get concrete assignments with steps, hints, and official doc links per video.' },
      { title: '3. Track & export', body: 'Check off videos and tasks locally, or export your schedule to Google Calendar (.ics).' },
    ],
    faqs: [
      {
        q: 'What kinds of assignments are generated?',
        a: 'Tasks rotate across Build, Debug, Predict Output, Explain, Refactor, and Challenge exercises grounded in video content.',
      },
      {
        q: 'Can I skip videos I already know?',
        a: 'Yes. Any video can be skipped and the schedule updates immediately.',
      },
      {
        q: 'Is it free?',
        a: 'Yes, 100% free and open source under the MIT license.',
      },
    ],
    related: [
      { label: 'YouTube Playlist Planner', to: '/youtube-playlist-planner' },
      { label: 'YouTube Playlist Length Calculator', to: '/youtube-playlist-length-calculator' },
      { label: 'FAQ', to: '/faq' },
    ],
  },
  {
    path: '/programming-roadmap',
    breadcrumb: 'Programming Roadmap',
    title: 'Programming Roadmap Generator (Python, React, DSA) — Free',
    description:
      'Turn any coding YouTube playlist into a structured programming roadmap with phases, hands-on coding tasks, and a daily study schedule.',
    h1: 'Free Programming Roadmaps Built From Top YouTube Courses',
    subtitle:
      'Pick a language or paste any coding playlist URL to get topic phases, practical coding assignments, and a realistic daily schedule.',
    steps: [
      { title: '1. Choose a track or playlist', body: 'Start with Python, React, DSA, or paste any coding playlist URL.' },
      { title: '2. Practice every video', body: 'Each video includes Build, Debug, Predict Output, or Refactor tasks.' },
      { title: '3. Pace to finish', body: 'Adjust hours/day and playback speed so you actually finish the course.' },
    ],
    faqs: [
      {
        q: 'How is this different from static roadmap checklists?',
        a: 'Static roadmaps only list topics. Playlist Roadmap Generator schedules real video courses around your daily hours and adds practice tasks per video.',
      },
      {
        q: 'Can I use my own YouTube playlist?',
        a: 'Yes—paste any public or unlisted coding playlist URL up to 300 videos.',
      },
    ],
    related: [
      { label: 'Python Roadmap', to: '/python-roadmap' },
      { label: 'React Roadmap', to: '/react-roadmap' },
      { label: 'DSA Roadmap', to: '/dsa-roadmap' },
    ],
  },
  {
    path: '/python-roadmap',
    breadcrumb: 'Python Roadmap',
    title: 'Python Roadmap Generator — Free YouTube Study Plan & Tasks',
    description:
      'Turn any Python YouTube course into a structured Python roadmap with phases, coding exercises, and a day-by-day study schedule.',
    h1: 'Python Roadmap Generator From YouTube Playlists',
    subtitle:
      'Master Python without getting stuck in tutorial hell. Paste a Python playlist URL to get structured phases, coding tasks, and a daily schedule.',
    steps: [
      { title: '1. Paste a Python playlist', body: 'Works with beginner, OOP, FastAPI, Django, or data science playlists.' },
      { title: '2. Build & debug', body: 'Practice variables, loops, functions, and APIs with checkable assignments.' },
      { title: '3. Track locally', body: 'Check off videos and tasks in your browser with .ics calendar export.' },
    ],
    faqs: [
      {
        q: 'How long does a Python beginner playlist take?',
        a: 'A 12-hour playlist at 1.25x speed with 1.5 hours/day takes roughly 8–10 days including practice tasks.',
      },
      {
        q: 'Are official Python docs linked?',
        a: 'Yes, relevant assignments include curated links to docs.python.org.',
      },
    ],
    related: [
      { label: 'Programming Roadmap', to: '/programming-roadmap' },
      { label: 'React Roadmap', to: '/react-roadmap' },
      { label: 'DSA Roadmap', to: '/dsa-roadmap' },
    ],
  },
  {
    path: '/react-roadmap',
    breadcrumb: 'React Roadmap',
    title: 'React Roadmap Generator — Free YouTube Study Plan & Projects',
    description:
      'Convert any React.js YouTube playlist into a structured React roadmap with component/hook assignments and a daily study schedule.',
    h1: 'React Roadmap Generator From YouTube Courses',
    subtitle:
      'Learn React components, hooks, state, and routing with a structured daily schedule and hands-on coding tasks.',
    steps: [
      { title: '1. Import a React playlist', body: 'Paste any React, TypeScript, or Next.js YouTube playlist.' },
      { title: '2. Practice hooks & state', body: 'Get concrete assignments and official react.dev documentation links.' },
      { title: '3. Stay consistent', body: 'Schedule your study around work or classes with rest days.' },
    ],
    faqs: [
      {
        q: 'Does it work for TypeScript + React playlists?',
        a: 'Yes, AI phases and assignments adapt to the technologies taught in your playlist.',
      },
    ],
    related: [
      { label: 'Programming Roadmap', to: '/programming-roadmap' },
      { label: 'Python Roadmap', to: '/python-roadmap' },
      { label: 'YouTube Playlist Planner', to: '/youtube-playlist-planner' },
    ],
  },
  {
    path: '/dsa-roadmap',
    breadcrumb: 'DSA Roadmap',
    title: 'DSA Roadmap Generator — Structured YouTube Study Schedule',
    description:
      'Organize long Data Structures & Algorithms YouTube playlists into a paced daily study roadmap with practice tasks and finish-date tracking.',
    h1: 'DSA Roadmap Generator for Long YouTube Playlists',
    subtitle:
      'Tackle 100+ video DSA playlists without burning out. Split long lectures across days, track progress, and hit your interview prep deadline.',
    steps: [
      { title: '1. Paste your DSA playlist', body: 'Supports large playlists up to 300 videos.' },
      { title: '2. Set your target date', body: 'Use Finish-in-Days to solve the exact hours/day you need.' },
      { title: '3. Split long lectures', body: '2-hour+ lectures automatically split across days to fit your budget.' },
    ],
    faqs: [
      {
        q: 'Can it handle 200+ video DSA playlists?',
        a: 'Yes, playlists up to 300 videos are supported and cached for fast loading.',
      },
    ],
    related: [
      { label: 'Programming Roadmap', to: '/programming-roadmap' },
      { label: 'Python Roadmap', to: '/python-roadmap' },
      { label: 'YouTube Playlist Length Calculator', to: '/youtube-playlist-length-calculator' },
    ],
  },
  {
    path: '/ai-study-planner',
    breadcrumb: 'AI Study Planner',
    title: 'Free AI Study Planner for YouTube Courses & Students',
    description:
      'Build a personalized AI study plan from any YouTube playlist. Get topic phases, practical assignments, and a daily schedule with zero sign-up.',
    h1: 'Free AI Study Planner With Hands-On Assignments',
    subtitle:
      'Turn passive video watching into an active study system. Paste any YouTube playlist to get structured phases, rotating practice tasks, and an adaptive schedule.',
    steps: [
      { title: '1. Paste any course playlist', body: 'Works with coding, CS, math, design, and exam-prep playlists.' },
      { title: '2. AI builds your syllabus', body: 'Generates takeaways and Build, Debug, Predict Output, or Explain tasks.' },
      { title: '3. Adapt as you go', body: 'Skip videos, change hours/day, or export to Google Calendar (.ics).' },
    ],
    faqs: [
      {
        q: 'Is the AI study planner really free?',
        a: 'Yes—100% free with no credit card or account required.',
      },
      {
        q: 'Where is my study data saved?',
        a: 'Locally in your browser (IndexedDB) with one-click JSON backup export.',
      },
    ],
    related: [
      { label: 'YouTube Playlist Planner', to: '/youtube-playlist-planner' },
      { label: 'Programming Roadmap', to: '/programming-roadmap' },
      { label: 'Study Guides', to: '/guides' },
    ],
  },
  {
    path: '/compare/syncstudy-alternative',
    breadcrumb: 'SyncStudy Alternative',
    title: 'SyncStudy Alternative — Free, Local-First YouTube Course Planner',
    description:
      'Looking for a free, open-source SyncStudy alternative with no login required? Compare Playlist Roadmap Generator vs SyncStudy.',
    h1: 'A Free, Local-First Alternative to SyncStudy',
    subtitle:
      'Get structured YouTube playlist phases, hands-on practice assignments, and adaptive daily scheduling without creating an account or locking your data in the cloud.',
    steps: [
      { title: 'Zero sign-up friction', body: 'Start immediately in your browser with IndexedDB local-first storage.' },
      { title: 'Bootcamp-style tasks', body: 'Rotating Build, Debug, Predict Output, and Refactor exercises per video.' },
      { title: 'Open source (MIT)', body: 'Inspect the code, export JSON/CSV/.ics anytime, and own your data.' },
    ],
    faqs: [
      {
        q: 'Why choose Playlist Roadmap Generator over SyncStudy?',
        a: 'No mandatory account, open-source MIT codebase, rotating multi-assignment tasks per video, and instant .ics/CSV export.',
      },
    ],
    related: [
      { label: 'YouTube Playlist Planner', to: '/youtube-playlist-planner' },
      { label: 'roadmap.sh Alternative', to: '/compare/roadmap-sh-alternative' },
      { label: 'Notion vs Playlist Roadmap', to: '/guides/notion-vs-playlist-roadmap' },
    ],
  },
  {
    path: '/compare/roadmap-sh-alternative',
    breadcrumb: 'roadmap.sh Alternative',
    title: 'roadmap.sh Alternative With Video Schedules & Daily Pacing',
    description:
      'Compare roadmap.sh with Playlist Roadmap Generator: turn real YouTube video courses into a scheduled, day-by-day study plan.',
    h1: 'A Scheduled, Video-First Alternative to roadmap.sh',
    subtitle:
      'roadmap.sh gives you static topic checklists. Playlist Roadmap Generator takes the actual YouTube course you want to watch and schedules every day around your hours.',
    steps: [
      { title: 'Real video courses', body: 'Starts from any YouTube playlist instead of abstract topic boxes.' },
      { title: 'Playback-speed math', body: 'Calculates exact finish dates at 1x, 1.25x, 1.5x, or 2x speed.' },
      { title: 'Guided practice', body: 'Generates concrete assignments with steps and official doc links.' },
    ],
    faqs: [
      {
        q: 'Can I use both roadmap.sh and Playlist Roadmap Generator?',
        a: 'Yes—use roadmap.sh to pick a career track, then paste a YouTube playlist for each skill into Playlist Roadmap Generator to actually finish it.',
      },
    ],
    related: [
      { label: 'Programming Roadmap', to: '/programming-roadmap' },
      { label: 'Python Roadmap', to: '/python-roadmap' },
      { label: 'DSA Roadmap', to: '/dsa-roadmap' },
    ],
  },
  {
    path: '/youtube-roadmap-generator',
    breadcrumb: 'YouTube Roadmap Generator',
    title: 'YouTube Roadmap Generator — Playlists & Long Videos to Study Plans',
    description:
      'Turn any YouTube playlist or long tutorial video into a structured study roadmap with phases, practice tasks, and a daily schedule.',
    h1: 'YouTube Roadmap Generator for Playlists and Long Videos',
    subtitle:
      'Whether it is a 60-video playlist or a 6-hour crash course, paste the YouTube link to get topic phases, practice tasks, and an adaptive daily plan.',
    steps: [
      { title: '1. Paste playlist or video', body: 'Supports public/unlisted playlists and single long videos.' },
      { title: '2. Auto-split into sections', body: 'Chapters, description timestamps, or equal time blocks.' },
      { title: '3. Schedule & export', body: 'Set hours/day and speed (1x–2x), then export to .ics or CSV.' },
    ],
    faqs: [
      {
        q: 'Can I turn a single 4-hour YouTube video into a roadmap?',
        a: 'Yes—chapters or timestamps are extracted into 10–30 minute study sections with timestamps.',
      },
    ],
    related: [
      { label: 'YouTube Playlist Study Planner', to: '/youtube-playlist-study-planner' },
      { label: 'Long Video Roadmap', to: '/long-video-roadmap' },
      { label: 'Study Guides', to: '/guides' },
    ],
  },
  {
    path: '/youtube-playlist-study-planner',
    breadcrumb: 'YouTube Playlist Study Planner',
    title: 'YouTube Playlist Study Planner — Free Daily Schedule & Tasks',
    description:
      'Plan how to finish any YouTube playlist around your daily hours and playback speed, with hands-on practice tasks and calendar export.',
    h1: 'YouTube Playlist Study Planner',
    subtitle:
      'Stop guessing how long a playlist will take. Build a realistic day-by-day study plan with practice tasks and Google Calendar export.',
    steps: [
      { title: '1. Import playlist', body: 'Paste any public or unlisted YouTube playlist URL.' },
      { title: '2. Set your pace', body: 'Choose hours/day, playback speed, and rest days.' },
      { title: '3. Track locally', body: 'Progress stays private in your browser (IndexedDB).' },
    ],
    faqs: [
      {
        q: 'Is this affiliated with YouTube?',
        a: 'No. Playlist Roadmap Generator is an independent open-source tool and is not affiliated with YouTube or Google.',
      },
    ],
    related: [
      { label: 'YouTube Roadmap Generator', to: '/youtube-roadmap-generator' },
      { label: 'Long Video Roadmap', to: '/long-video-roadmap' },
      { label: 'FAQ', to: '/faq' },
    ],
  },
  {
    path: '/long-video-roadmap',
    breadcrumb: 'Long Video Roadmap',
    title: 'Long Video Roadmap — Split 4-Hour YouTube Videos Into Daily Plans',
    description:
      'Split long YouTube lectures and crash courses into 10–30 minute study sections using chapters and timestamps, with a daily schedule.',
    h1: 'Turn One Long YouTube Video Into a Daily Study Roadmap',
    subtitle:
      'Watching a 6-hour one-shot video in one sitting rarely sticks. Split it into structured sections with timestamps, takeaways, and daily pacing.',
    steps: [
      { title: '1. Paste video link', body: 'Works with watch?v=, youtu.be/, and ?t= links.' },
      { title: '2. Smart sectioning', body: 'Uses creator chapters first, then description timestamps, then equal blocks.' },
      { title: '3. Jump to exact second', body: 'Every section links directly to its timestamp on YouTube.' },
    ],
    faqs: [
      {
        q: 'What if a long video has no chapters?',
        a: 'We check description timestamps next, then transcript boundaries, or split into clearly labelled approximate time blocks.',
      },
    ],
    related: [
      { label: 'YouTube Roadmap Generator', to: '/youtube-roadmap-generator' },
      { label: 'YouTube Playlist Study Planner', to: '/youtube-playlist-study-planner' },
      { label: 'About', to: '/about' },
    ],
  },
]
