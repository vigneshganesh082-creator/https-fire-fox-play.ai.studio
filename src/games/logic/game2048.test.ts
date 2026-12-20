import test from 'node:test';
import assert from 'node:assert/strict';
import {
  slideLineLeft,
  moveBoard2048,
  canMove2048,
  getMaxTile,
  createInitialBoard2048,
} from './game2048';

test('slideLineLeft merges pairs once per move and computes score', () => {
  const res1 = slideLineLeft([2, 2, 2, 2]);
  assert.deepEqual(res1.line, [4, 4, 0, 0]);
  assert.equal(res1.gained, 8);
  assert.equal(res1.mergedCount, 2);
  assert.equal(res1.moved, true);

  const res2 = slideLineLeft([0, 4, 0, 4]);
  assert.deepEqual(res2.line, [8, 0, 0, 0]);
  assert.equal(res2.gained, 8);
  assert.equal(res2.moved, true);

  const res3 = slideLineLeft([2, 4, 8, 16]);
  assert.deepEqual(res3.line, [2, 4, 8, 16]);
  assert.equal(res3.moved, false);
});

test('moveBoard2048 works in all four directions', () => {
  const board = [
    [2, 0, 0, 2],
    [0, 4, 0, 0],
    [0, 4, 0, 0],
    [0, 0, 0, 0],
  ];

  const right = moveBoard2048(board, 'right');
  assert.deepEqual(right.board[0], [0, 0, 0, 4]);
  assert.equal(right.gained, 4);

  const down = moveBoard2048(board, 'down');
  assert.equal(down.board[3][1], 8);
  assert.equal(down.board[3][0], 2);
  assert.equal(down.board[3][3], 2);

  const up = moveBoard2048(board, 'up');
  assert.equal(up.board[0][1], 8);
});

test('canMove2048 accurately detects game over', () => {
  const locked = [
    [2, 4, 2, 4],
    [4, 2, 4, 2],
    [2, 4, 2, 4],
    [4, 2, 4, 2],
  ];
  assert.equal(canMove2048(locked), false);
  assert.equal(getMaxTile(locked), 4);

  const mergeable = [
    [2, 4, 2, 4],
    [4, 2, 4, 2],
    [2, 4, 2, 4],
    [4, 2, 4, 4],
  ];
  assert.equal(canMove2048(mergeable), true);

  const initial = createInitialBoard2048(() => 0.1);
  const nonZero = initial.flat().filter((v) => v > 0).length;
  assert.equal(nonZero, 2);
});
