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
]
