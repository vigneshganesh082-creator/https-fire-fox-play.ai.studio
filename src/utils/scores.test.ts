import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createScoreEntry,
  filterAndSortScores,
  getBestScoreForGame,
  computeSummaryStats,
  formatScoreValue,
} from './scores';
import type { ScoreEntry } from '../types/arcade';

const sampleEntries: ScoreEntry[] = [
  { id: '1', gameId: 'ember-runner', score: 300, detail: '4 embers', playedAt: '2026-12-10T10:00:00Z' },
  { id: '2', gameId: 'ember-runner', score: 750, detail: '11 embers', playedAt: '2026-12-12T10:00:00Z' },
  { id: '3', gameId: 'reaction-rush', score: 260, detail: '5/5 rounds', playedAt: '2026-12-11T10:00:00Z' },
  { id: '4', gameId: 'reaction-rush', score: 215, detail: '5/5 rounds', playedAt: '2026-12-13T10:00:00Z' },
];

test('getBestScoreForGame respects higherIsBetter and lowerIsBetter', () => {
  assert.equal(getBestScoreForGame(sampleEntries, 'ember-runner'), 750);
  assert.equal(getBestScoreForGame(sampleEntries, 'reaction-rush'), 215);
  assert.equal(getBestScoreForGame(sampleEntries, 'color-flip'), null);
});

test('createScoreEntry flags new personal best correctly', () => {
  const winRun = createScoreEntry(sampleEntries, 'ember-runner', 900, '15 embers', '2026-12-15T10:00:00Z');
  assert.equal(winRun.isNewBest, true);
  assert.equal(winRun.nextHistory.length, 5);
  assert.equal(winRun.nextHistory[0].score, 900);

  const slowerReaction = createScoreEntry(sampleEntries, 'reaction-rush', 300, '5/5 rounds', '2026-12-15T10:00:00Z');
  assert.equal(slowerReaction.isNewBest, false);

  const fasterReaction = createScoreEntry(sampleEntries, 'reaction-rush', 195, '5/5 rounds', '2026-12-15T10:00:00Z');
  assert.equal(fasterReaction.isNewBest, true);
});

test('filterAndSortScores filters by game and sorts by date and score', () => {
  const filtered = filterAndSortScores(sampleEntries, 'ember-runner', 'score');
  assert.equal(filtered.length, 2);
  assert.equal(filtered[0].score, 750);

  const reactionSorted = filterAndSortScores(sampleEntries, 'reaction-rush', 'score');
  assert.equal(reactionSorted[0].score, 215);

  const byDate = filterAndSortScores(sampleEntries, 'all', 'date');
  assert.equal(byDate[0].id, '4');
});

test('computeSummaryStats and formatScoreValue produce accurate outputs', () => {
  const summary = computeSummaryStats(sampleEntries);
  assert.equal(summary.totalRuns, 4);
  assert.equal(summary.gamesPlayed, 2);
  assert.equal(summary.bestMap['ember-runner'], 750);
  assert.equal(summary.bestMap['reaction-rush'], 215);
  assert.equal(formatScoreValue('reaction-rush', 215), '215 ms');
  assert.equal(formatScoreValue('tile-stack', 18), '18 floors');
  assert.equal(formatScoreValue('ember-runner', 1200), '1,200 pts');
});
