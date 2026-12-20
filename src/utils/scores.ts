import { GAMES_CATALOG, SEED_SCORE_HISTORY, getGameById } from '../data/catalog';
import type { GameId, ScoreEntry } from '../types/arcade';

export const SCORE_STORAGE_KEY = 'firefoxplay_scores_v1';
export const MAX_SCORE_HISTORY = 100;

export type ScoreSortKey = 'date' | 'score' | 'game';

export function isBetterScore(gameId: GameId, candidate: number, currentBest: number): boolean {
  const meta = getGameById(gameId);
  return meta.higherIsBetter ? candidate > currentBest : candidate < currentBest;
}

export function getBestScoreForGame(entries: ScoreEntry[], gameId: GameId): number | null {
  const matching = entries.filter((e) => e.gameId === gameId);
  if (matching.length === 0) return null;
  const meta = getGameById(gameId);
  return matching.reduce((best, entry) => {
    if (meta.higherIsBetter) {
      return entry.score > best ? entry.score : best;
    }
    return entry.score < best ? entry.score : best;
  }, matching[0].score);
}

export function createScoreEntry(
  existing: ScoreEntry[],
  gameId: GameId,
  score: number,
  detail: string,
  playedAt = new Date().toISOString()
): { entry: ScoreEntry; isNewBest: boolean; nextHistory: ScoreEntry[] } {
  const prevBest = getBestScoreForGame(existing, gameId);
  const roundedScore = Math.round(score);
  const isNewBest = prevBest === null || isBetterScore(gameId, roundedScore, prevBest);
  const entry: ScoreEntry = {
    id: `run-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    gameId,
    score: roundedScore,
    detail,
    playedAt,
    isBest: isNewBest,
  };
  const nextHistory = [entry, ...existing].slice(0, MAX_SCORE_HISTORY);
  return { entry, isNewBest, nextHistory };
}

export function filterAndSortScores(
  entries: ScoreEntry[],
  gameFilter: GameId | 'all',
  sortBy: ScoreSortKey
): ScoreEntry[] {
  const filtered =
    gameFilter === 'all' ? entries : entries.filter((e) => e.gameId === gameFilter);
  const copy = [...filtered];

  copy.sort((a, b) => {
    if (sortBy === 'date') {
      return new Date(b.playedAt).getTime() - new Date(a.playedAt).getTime();
    }
    if (sortBy === 'game') {
      const nameA = getGameById(a.gameId).title;
      const nameB = getGameById(b.gameId).title;
      const cmp = nameA.localeCompare(nameB);
      if (cmp !== 0) return cmp;
      return new Date(b.playedAt).getTime() - new Date(a.playedAt).getTime();
    }
    // sortBy === 'score'
    if (a.gameId === b.gameId) {
      const meta = getGameById(a.gameId);
      return meta.higherIsBetter ? b.score - a.score : a.score - b.score;
    }
    return b.score - a.score;
  });

  return copy;
}

export function formatScoreValue(gameId: GameId, score: number): string {
  const meta = getGameById(gameId);
  const val = Math.round(score).toLocaleString('en-US');
  if (meta.scoreUnit === 'ms') return `${val} ms`;
  if (meta.scoreUnit === 'floors') return `${val} floors`;
  return `${val} pts`;
}

export function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Recent';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function computeSummaryStats(entries: ScoreEntry[]): {
  totalRuns: number;
  gamesPlayed: number;
  bestMap: Record<GameId, number | null>;
} {
  const bestMap = {} as Record<GameId, number | null>;
  const seen = new Set<GameId>();
  for (const game of GAMES_CATALOG) {
    bestMap[game.id] = getBestScoreForGame(entries, game.id);
    if (bestMap[game.id] !== null) seen.add(game.id);
  }
  return {
    totalRuns: entries.length,
    gamesPlayed: seen.size,
    bestMap,
  };
}

export function loadScoreHistory(): ScoreEntry[] {
  if (typeof window === 'undefined') return SEED_SCORE_HISTORY;
  try {
    const raw = window.localStorage.getItem(SCORE_STORAGE_KEY);
    if (raw === null) {
      // Seed initial showcase entries once on very first visit
      window.localStorage.setItem(SCORE_STORAGE_KEY, JSON.stringify(SEED_SCORE_HISTORY));
      return SEED_SCORE_HISTORY;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is ScoreEntry =>
        item &&
        typeof item.id === 'string' &&
        typeof item.gameId === 'string' &&
        typeof item.score === 'number' &&
        typeof item.playedAt === 'string'
    );
  } catch {
    return SEED_SCORE_HISTORY;
  }
}

export function saveScoreHistory(entries: ScoreEntry[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SCORE_STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // ignore storage quota errors
  }
}
