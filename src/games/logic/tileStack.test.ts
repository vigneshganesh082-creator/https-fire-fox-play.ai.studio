import test from 'node:test';
import assert from 'node:assert/strict';
import {
  evaluateStackDrop,
  STACK_BASE_WIDTH,
  STACK_PERFECT_TOLERANCE,
  getStackSpeed,
} from './tileStack';

test('evaluateStackDrop snaps perfectly inside tolerance and rewards combo', () => {
  const base = { x: 100, width: 160, floor: 0 };
  const result = evaluateStackDrop(base, 100 + STACK_PERFECT_TOLERANCE - 1, 160, 4);
  assert.equal(result.missed, false);
  assert.equal(result.perfect, true);
  assert.equal(result.nextCombo, 5);
  assert.ok(result.nextWidth > 160);
  assert.ok(result.nextWidth <= STACK_BASE_WIDTH);
  assert.equal(result.shard, null);
});

test('evaluateStackDrop slices overhang accurately on partial overlap', () => {
  const base = { x: 100, width: 200, floor: 2 };
  const result = evaluateStackDrop(base, 150, 200, 2);
  assert.equal(result.missed, false);
  assert.equal(result.perfect, false);
  assert.equal(result.nextCombo, 0);
  assert.equal(result.placed?.x, 150);
  assert.equal(result.placed?.width, 150);
  assert.equal(result.shard?.side, 'right');
  assert.equal(result.shard?.width, 50);
});

test('evaluateStackDrop detects complete miss and speed ramps smoothly', () => {
  const base = { x: 100, width: 120, floor: 5 };
  const result = evaluateStackDrop(base, 260, 120, 1);
  assert.equal(result.missed, true);
  assert.equal(result.placed, null);
  assert.ok(getStackSpeed(15) > getStackSpeed(0));
  assert.ok(getStackSpeed(100) <= 340);
});
