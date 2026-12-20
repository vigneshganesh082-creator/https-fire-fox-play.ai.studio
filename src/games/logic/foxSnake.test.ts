import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createInitialSnakeState,
  getSnakeStepMs,
  queueSnakeDirection,
  stepSnakeState,
} from './foxSnake';

test('foxSnake advances forward and ignores reverse direction inputs', () => {
  const start = createInitialSnakeState(12, 10, () => 0.1);
  const reversed = queueSnakeDirection(start, 'left');
  assert.equal(reversed.queuedDir, 'right');

  const stepped = stepSnakeState(reversed, () => 0.2);
  assert.equal(stepped.gameOver, false);
  assert.equal(stepped.segments[0].x, start.segments[0].x + 1);
  assert.equal(stepped.segments.length, 3);
});

test('foxSnake eats food, grows, scores, and speeds up', () => {
  const start = createInitialSnakeState(12, 10, () => 0.1);
  const rigged = {
    ...start,
    food: { x: start.segments[0].x + 1, y: start.segments[0].y },
  };
  const next = stepSnakeState(rigged, () => 0.4);
  assert.equal(next.ateFood, true);
  assert.equal(next.berries, 1);
  assert.equal(next.score, 10);
  assert.equal(next.segments.length, 4);
  assert.ok(getSnakeStepMs(10) < getSnakeStepMs(0));
});

test('foxSnake detects wall collision cleanly', () => {
  const start = createInitialSnakeState(6, 6, () => 0.1);
  const atEdge = {
    ...start,
    segments: [{ x: 5, y: 2 }, { x: 4, y: 2 }, { x: 3, y: 2 }],
    dir: 'right' as const,
    queuedDir: 'right' as const,
  };
  const hit = stepSnakeState(atEdge);
  assert.equal(hit.gameOver, true);
});
