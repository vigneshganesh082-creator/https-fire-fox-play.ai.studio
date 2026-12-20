export const REACTION_TOTAL_ROUNDS = 5;

export function getReactionRating(avgMs: number): string {
  if (avgMs <= 200) return 'Lightning';
  if (avgMs <= 245) return 'Sharp';
  if (avgMs <= 295) return 'Quick';
  if (avgMs <= 360) return 'Steady';
  return 'Warming Up';
}

export function computeReactionStats(times: number[]): {
  avgMs: number;
  bestMs: number;
  worstMs: number;
  rating: string;
} {
  if (times.length === 0) {
    return { avgMs: 0, bestMs: 0, worstMs: 0, rating: 'Warming Up' };
  }
  const sum = times.reduce((acc, v) => acc + v, 0);
  const avgMs = Math.round(sum / times.length);
  const bestMs = Math.round(Math.min(...times));
  const worstMs = Math.round(Math.max(...times));
  return {
    avgMs,
    bestMs,
    worstMs,
    rating: getReactionRating(avgMs),
  };
}

export function getRandomWaitDelayMs(rng: () => number = Math.random): number {
  // Fair delay window between 1350ms and 3400ms
  return Math.round(1350 + rng() * 2050);
}
