import type he from './he';

const en: typeof he = {
  appName: 'Hadata',
  tagline: 'You are the Prime Minister. Stop the hadata.',
  crawl: {
    chapter: 'Chapter I: The Warning',
    title: 'HADATA',
    body: [
      'In a small country by the sea, something is starting to creep in.',
      'Outside money buys influence. Schools change their curriculum. Street stands pop up on every corner.',
      'Nobody knows yet who is behind it.',
      'You are the Prime Minister. You have time. But not much.',
    ],
    skip: 'Skip',
  },
  menu: { newGame: 'New game', continue: 'Continue', language: 'עברית' },
  clock: { day: 'Day {{day}}', paused: 'Paused', pause: 'Pause', play: 'Play' },
  map: {
    hint: 'Tap a region to see what is happening there',
    national: 'National hadata',
    legendLow: 'Secular',
    legendHigh: 'Religious',
  },
  region: {
    hadata: 'Hadata level',
    ignorance: 'Ignorance',
    mood: 'Mood toward the PM',
    forces: 'Active forces',
    unknownForce: 'Unknown force',
    unknownHint: 'Something is pushing hadata here. Nobody knows who yet.',
    policies: 'Active policies',
    noPolicies: 'None yet. Policies arrive in the next step.',
    trend: 'Trend: {{sign}}{{value}} a day',
    close: 'Close',
  },
  msg: {
    title: 'What happened',
    hadataRose: 'Hadata in {{region}} passed {{level}}. Without investment in education and culture it keeps climbing.',
    forceRevealed: 'Uncovered: {{force}}. They were active in {{region}} for {{days}} days and could not hide any longer.',
    empty: 'Quiet so far. But hadata is already creeping.',
  },
};
export default en;
