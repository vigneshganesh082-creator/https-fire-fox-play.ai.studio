export type GameId =
  | 'fox-snake'
  | 'ember-runner'
  | 'tile-stack'
  | '2048-pulse'
  | 'reaction-rush'
  | 'color-flip';

export type GameCategory = 'All' | 'Arcade' | 'Puzzle' | 'Reflex';

export interface GameMeta {
  id: GameId;
  title: string;
  tagline: string;
  description: string;
  category: Exclude<GameCategory, 'All'>;
  roundLength: string;
  controlsHint: string;
  scoreUnit: 'pts' | 'floors' | 'ms' | 'streak';
  higherIsBetter: boolean;
  coverImage?: string;
  featured?: boolean;
  accentColor: string;
  arenaBg: string;
}

export interface ScoreEntry {
  id: string;
  gameId: GameId;
  score: number;
  detail: string;
  playedAt: string; // ISO string
  isBest?: boolean;
}

export type NewsCategory = 'All' | 'Arcade' | 'Puzzle' | 'Racing' | 'Updates';

export interface NewsArticle {
  id: string;
  title: string;
  summary: string;
  category: Exclude<NewsCategory, 'All'>;
  releaseWindow: string;
  publishedDate: string;
  readTime: string;
  coverImage?: string;
  coverTheme?: 'orbit' | 'wordcraft' | 'rally' | 'lantern';
  highlights: string[];
  paragraphs: string[];
  featured?: boolean;
}

export type GameRuntimePhase = 'title' | 'playing' | 'paused' | 'gameover';
