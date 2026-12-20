import test from 'node:test';
import assert from 'node:assert/strict';
import { computeReactionStats, getReactionRating } from './reactionRush';
import { generateFlipPrompt, evaluateFlipAnswer, getFlipRoundDurationMs } from './colorFlip';
import { boxesOverlap, computeRunnerScore, getFoxHitbox, getRunnerSpeed } from './emberRunner';

test('reactionRush computes average, best, worst, and rating', () => {
  const stats = computeReactionStats([220, 260, 180, 240, 200]);
  assert.equal(stats.avgMs, 220);
  assert.equal(stats.bestMs, 180);
  assert.equal(stats.worstMs, 260);
  assert.equal(stats.rating, 'Sharp');
  assert.equal(getReactionRating(190), 'Lightning');
});

test('colorFlip generates coherent match and mismatch prompts', () => {
  const matchPrompt = generateFlipPrompt(() => 0.1);
  assert.equal(matchPrompt.isMatch, true);
  assert.equal(evaluateFlipAnswer(matchPrompt, true), true);
  assert.equal(evaluateFlipAnswer(matchPrompt, false), false);

  const mismatchPrompt = generateFlipPrompt(() => 0.8);
  assert.equal(mismatchPrompt.isMatch, false);
  assert.notEqual(mismatchPrompt.word, mismatchPrompt.inkName);
  assert.ok(getFlipRoundDurationMs(20) < getFlipRoundDurationMs(0));
  assert.ok(getFlipRoundDurationMs(200) >= 1350);
});

test('emberRunner hitboxes, overlap, speed ramp, and scoring behave accurately', () => {
  const standing = getFoxHitbox(80, 328, false);
  const ducking = getFoxHitbox(80, 328, true);
  assert.ok(ducking.h < standing.h);
  assert.equal(boxesOverlap(standing, { x: 90, y: 295, w: 20, h: 30 }), true);
  assert.equal(boxesOverlap(standing, { x: 400, y: 295, w: 20, h: 30 }), false);
  assert.equal(computeRunnerScore(120, 4), 220);
  assert.ok(getRunnerSpeed(20) > getRunnerSpeed(0));
});
