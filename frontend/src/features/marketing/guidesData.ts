export interface GuideArticle {
  slug: string
  title: string
  description: string
  readTime: string
  category: string
  sections: { heading: string; body: string }[]
}

export const GUIDES: GuideArticle[] = [
  {
    slug: 'how-to-finish-youtube-playlist',
    title: 'How to Actually Finish a 50-Video YouTube Playlist (Without Quitting)',
    description:
      'A practical, time-boxed system to turn long YouTube courses into daily study blocks with playback-speed math and active practice.',
    readTime: '4 min read',
    category: 'Study Systems',
    sections: [
      {
        heading: 'Why Most People Quit Around Video 8',
        body: 'YouTube is built for discovery, not completion. Without a finish date, daily hour budget, or practice checkpoints, a 40-video playlist feels endless—and sidebar recommendations pull you away.',
      },
      {
        heading: '1. Calculate Real Time at Your Playback Speed',
        body: 'A 15-hour playlist at 1.25x speed takes 12 hours of watch time. Add ~30% for hands-on practice, and you have a realistic 16-hour course—about 11 days at 1.5 hours/day.',
      },
      {
        heading: '2. Split Long Videos Across Days',
        body: 'Never let a single 3-hour lecture break your streak. Split long videos across two or three study sessions so every day fits your schedule.',
      },
    ],
  },
  {
    slug: 'escape-tutorial-hell',
    title: 'How to Escape Tutorial Hell Using Practice Assignments',
    description:
      'Why passive video watching creates an illusion of competence—and how Build, Debug, and Predict-Output tasks lock in what you learn.',
    readTime: '4 min read',
    category: 'Learning Science',
    sections: [
      {
        heading: 'The Illusion of Competence',
        body: 'Watching an instructor write clean code feels effortless. The moment you open a blank editor, you freeze—because recognition is not recall.',
      },
      {
        heading: 'Rotate Task Types After Every Video',
        body: 'Instead of only copying code, alternate between Build (apply in a fresh scenario), Debug (fix a broken snippet), Predict Output (trace execution), and Explain (teach the concept in 2 sentences).',
      },
    ],
  },
  {
    slug: 'notion-vs-playlist-roadmap',
    title: 'Notion Course Tracker vs Automated Playlist Roadmap Generator',
    description:
      'An honest comparison between manual Notion playlist databases and automated YouTube playlist scheduling.',
    readTime: '3 min read',
    category: 'Comparisons',
    sections: [
      {
        heading: 'Where Notion Wins',
        body: 'Notion is great if you want a custom all-in-one workspace for long-form notes, wikis, and personal life databases.',
      },
      {
        heading: 'Where Playlist Roadmap Generator Wins',
        body: 'Manual Notion templates require copying every video title and duration by hand and still cannot auto-split long lectures or recalculate finish dates when you change playback speed. Playlist Roadmap Generator automates extraction, phasing, assignments, and .ics calendar export in seconds.',
      },
    ],
  },
]
