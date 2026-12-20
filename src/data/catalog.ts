import type { GameMeta, NewsArticle, ScoreEntry } from '../types/arcade';

export const HERO_ART_SRC = '/src/assets/images/hero_fox_arcade_1797780516930.jpg';

export const GAMES_CATALOG: GameMeta[] = [
  {
    id: 'fox-snake',
    title: 'Fox Snake',
    tagline: 'Retro HTML5 canvas snake with speed boosts and golden berries.',
    description:
      'Play right on the homepage. Collect ember berries to grow longer, grab rare golden orbs for bonus points, and survive rising arcade speeds.',
    category: 'Arcade',
    roundLength: '1–2 min',
    controlsHint: 'Arrow Keys / WASD / D-Pad · Space Start',
    scoreUnit: 'pts',
    higherIsBetter: true,
    accentColor: '#EA580C',
    arenaBg: '#0F172A',
  },
  {
    id: 'ember-runner',
    title: 'Ember Runner',
    tagline: 'Sprint, leap, and duck across glowing basalt ridges.',
    description:
      'Guide the fire fox across an endless twilight canyon. Jump obsidian pillars, duck under swooping embers, and chain ember pickups as the canyon speeds up.',
    category: 'Arcade',
    roundLength: '1–3 min',
    controlsHint: 'Space / Up Jump · Down Duck · Esc Pause',
    scoreUnit: 'pts',
    higherIsBetter: true,
    coverImage: '/src/assets/images/game_ember_runner_1797780517300.jpg',
    featured: true,
    accentColor: '#EA580C',
    arenaBg: '#121826',
  },
  {
    id: 'tile-stack',
    title: 'Tile Stack',
    tagline: 'Drop ceramic slabs with razor precision to build sky-high.',
    description:
      'Tap or press Space right as each sliding slab aligns over the tower. Overhangs shear away; five consecutive perfect snaps widen your slab back up.',
    category: 'Arcade',
    roundLength: '1 min',
    controlsHint: 'Space / Click Drop · Esc Pause',
    scoreUnit: 'floors',
    higherIsBetter: true,
    coverImage: '/src/assets/images/game_tile_stack_1797780516372.jpg',
    accentColor: '#D97706',
    arenaBg: '#131D2E',
  },
  {
    id: '2048-pulse',
    title: '2048 Pulse',
    tagline: 'Slide and merge matte ceramic tiles toward 2048.',
    description:
      'Combine matching numbers on a calm 4x4 architectural board. Plan ahead with single-step undo and chase your personal best tile.',
    category: 'Puzzle',
    roundLength: '3–5 min',
    controlsHint: 'Arrow Keys / WASD / Swipe · Z Undo',
    scoreUnit: 'pts',
    higherIsBetter: true,
    coverImage: '/src/assets/images/game_2048_pulse_1797780516641.jpg',
    accentColor: '#C2410C',
    arenaBg: '#1E2430',
  },
  {
    id: 'reaction-rush',
    title: 'Reaction Rush',
    tagline: 'Five split-second strikes to benchmark your reflexes.',
    description:
      'Wait for the charcoal ring to flash amber, then strike immediately. Average across five clean rounds with false-start protection.',
    category: 'Reflex',
    roundLength: '30 sec',
    controlsHint: 'Click / Space When Amber · Esc Pause',
    scoreUnit: 'ms',
    higherIsBetter: false,
    coverImage: '/src/assets/images/game_reaction_rush_1797780516171.jpg',
    accentColor: '#EA580C',
    arenaBg: '#14171F',
  },
  {
    id: 'color-flip',
    title: 'Color Flip',
    tagline: 'Does the printed word match the ink color? Decide fast.',
    description:
      'A classic brain-teasing speed sprint. Tap Match or Mismatch before the round timer expires. Speed climbs every five correct answers.',
    category: 'Reflex',
    roundLength: '45 sec',
    controlsHint: 'Left / A No · Right / D Yes · Esc Pause',
    scoreUnit: 'pts',
    higherIsBetter: true,
    accentColor: '#2563EB',
    arenaBg: '#151923',
  },
];

export const UPCOMING_NEWS: NewsArticle[] = [
  {
    id: 'news-dune-drift',
    title: 'Coastline Drift Brings One-Button Rally Racing Next Month',
    summary:
      'Our upcoming cliffside drift game lets players hold a single button to kick out the tail, clip apex flags, and chain sunset dust boosts across six tracks.',
    category: 'Racing',
    releaseWindow: 'January 2027',
    publishedDate: 'Dec 18, 2026',
    readTime: '3 min read',
    coverImage: '/src/assets/images/news_upcoming_racing_1797780519928.jpg',
    featured: true,
    highlights: [
      'Six handcrafted coastal cliff circuits with live time-of-day shifts',
      'One-button touch and Spacebar drift physics built for 60-second runs',
      'Ghost replay races drawn straight from your own best lap times',
    ],
    paragraphs: [
      'Coastline Drift is the next headline release joining the Fire Fox Play arcade in January. Designed around quick lunch-break sessions, every track plays out over three snappy laps where holding the corner just a fraction longer fills your boost bar.',
      'Instead of complex steering menus, Coastline Drift uses a tight one-button drift curve. Release early for a safe exit, or hold right up to the guardrail to unleash a dusty surge down the straightaway. Every turn feels readable on the very first run.',
      'At launch, the game will hook directly into your Fire Fox Play Score History so you can see lap-time progression across every circuit and race against your personal ghost car with zero loading screens.',
    ],
  },
  {
    id: 'news-orbit-pin',
    title: 'Orbit Pin: Gravity Puzzle Rooms Enter Final Playtesting',
    summary:
      'Bend tiny glowing satellites around ringed moons to hit target gates in as few launches as possible. Forty bite-sized stages arrive in February.',
    category: 'Puzzle',
    releaseWindow: 'February 2027',
    publishedDate: 'Dec 14, 2026',
    readTime: '2 min read',
    coverTheme: 'orbit',
    highlights: [
      '40 handcrafted orbital puzzle rooms with one-tap undo',
      'Star mastery awards based on launch count and clean rebounds',
      'Optional color-blind trajectory lines baked in from day one',
    ],
    paragraphs: [
      'Following the popularity of 2048 Pulse, our puzzle team has been tuning Orbit Pin — a serene physics slingshot game built on predictable two-body gravity arcs. Pull back, preview your curved path, and thread the needle past twin moons.',
      'Each puzzle fits on a single screen and resets in under a second, keeping the focus on clever experimentation rather than penalty timers. Early playtesters say stages 25 through 40 spark the best "aha" moments of the entire collection.',
    ],
  },
  {
    id: 'news-lantern-hop',
    title: 'Lantern Hop Night Mode Adds Endless Weather Challenges',
    summary:
      'Ember Runner’s companion update introduces drifting fog banks, crosswind lantern gusts, and double-ember bonus ridges for high-score hunters.',
    category: 'Arcade',
    releaseWindow: 'Late January 2027',
    publishedDate: 'Dec 10, 2026',
    readTime: '2 min read',
    coverTheme: 'lantern',
    highlights: [
      'Dynamic wind gusts shift jump hang-time on ridge segments',
      'Three new ember streak bonuses reward consecutive clean leaps',
      'Improved mobile thumb-zone responsiveness for rapid ducking',
    ],
    paragraphs: [
      'Ember Runner players have logged thousands of jumps this month, so we are expanding the twilight canyon with seasonal weather hazards and brighter ember trails. The update preserves the crisp jump timing players already know while rewarding bold aerial streaks.',
      'We are also rolling out a fresh set of visual cues ahead of swooping birds so high-speed runs stay fair even past 1,500 points.',
    ],
  },
  {
    id: 'news-word-sprint',
    title: 'Daily 60-Second Word Sprint Opens Early Preview Notes',
    summary:
      'Build the longest chain of valid four- to seven-letter words on a shifting hex tray before the clock rings. No accounts required.',
    category: 'Updates',
    releaseWindow: 'March 2027',
    publishedDate: 'Dec 06, 2026',
    readTime: '2 min read',
    coverTheme: 'wordcraft',
    highlights: [
      'Fresh daily letter tray seeded consistently for every player',
      'Chain bonuses multiply fast when consecutive words share a tile',
      'Compact score share cards formatted for instant copying',
    ],
    paragraphs: [
      'Coming early next spring, Word Sprint takes the quick competitive thrill of viral daily word games and strips away clutter. One 60-second tray, instant dictionary checks in the browser, and clean streak history saved right on your device.',
      'Every finished sprint automatically records your best word alongside your total score so you can track vocabulary streaks week over week.',
    ],
  },
];

export const SEED_SCORE_HISTORY: ScoreEntry[] = [
  {
    id: 'seed-0',
    gameId: 'fox-snake',
    score: 140,
    detail: '9 berries · Length 12',
    playedAt: '2026-12-20T06:45:00.000Z',
  },
  {
    id: 'seed-1',
    gameId: 'ember-runner',
    score: 640,
    detail: '12 embers collected',
    playedAt: '2026-12-19T18:20:00.000Z',
  },
  {
    id: 'seed-2',
    gameId: 'tile-stack',
    score: 24,
    detail: '6 perfect snaps',
    playedAt: '2026-12-19T14:05:00.000Z',
  },
  {
    id: 'seed-3',
    gameId: '2048-pulse',
    score: 3180,
    detail: 'Max tile 512',
    playedAt: '2026-12-18T21:12:00.000Z',
  },
  {
    id: 'seed-4',
    gameId: 'reaction-rush',
    score: 248,
    detail: '5/5 clean rounds',
    playedAt: '2026-12-18T11:40:00.000Z',
  },
  {
    id: 'seed-5',
    gameId: 'color-flip',
    score: 19,
    detail: 'Streak of 11',
    playedAt: '2026-12-17T16:55:00.000Z',
  },
];

export function getGameById(id: GameMeta['id']): GameMeta {
  const found = GAMES_CATALOG.find((g) => g.id === id);
  return found ?? GAMES_CATALOG[0];
}
