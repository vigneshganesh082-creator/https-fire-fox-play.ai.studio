export type Board2048 = number[][];
export type Direction2048 = 'left' | 'right' | 'up' | 'down';

export function createEmptyBoard(size = 4): Board2048 {
  return Array.from({ length: size }, () => Array.from({ length: size }, () => 0));
}

export function cloneBoard(board: Board2048): Board2048 {
  return board.map((row) => [...row]);
}

export function getEmptyCells(board: Board2048): Array<{ r: number; c: number }> {
  const cells: Array<{ r: number; c: number }> = [];
  for (let r = 0; r < board.length; r++) {
    for (let c = 0; c < board[r].length; c++) {
      if (board[r][c] === 0) cells.push({ r, c });
    }
  }
  return cells;
}

export function spawnRandomTile(
  board: Board2048,
  rng: () => number = Math.random
): Board2048 {
  const empty = getEmptyCells(board);
  if (empty.length === 0) return board;
  const pick = empty[Math.floor(rng() * empty.length)];
  const value = rng() < 0.88 ? 2 : 4;
  const next = cloneBoard(board);
  next[pick.r][pick.c] = value;
  return next;
}

export function createInitialBoard2048(rng: () => number = Math.random): Board2048 {
  const empty = createEmptyBoard(4);
  return spawnRandomTile(spawnRandomTile(empty, rng), rng);
}

export function slideLineLeft(line: number[]): {
  line: number[];
  gained: number;
  mergedCount: number;
  moved: boolean;
} {
  const compact = line.filter((v) => v !== 0);
  const out: number[] = [];
  let gained = 0;
  let mergedCount = 0;

  let i = 0;
  while (i < compact.length) {
    if (i + 1 < compact.length && compact[i] === compact[i + 1]) {
      const merged = compact[i] * 2;
      out.push(merged);
      gained += merged;
      mergedCount += 1;
      i += 2;
    } else {
      out.push(compact[i]);
      i += 1;
    }
  }

  while (out.length < line.length) {
    out.push(0);
  }

  const moved = out.some((val, idx) => val !== line[idx]);
  return { line: out, gained, mergedCount, moved };
}

function rotateClockwise(board: Board2048): Board2048 {
  const n = board.length;
  const res = createEmptyBoard(n);
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      res[c][n - 1 - r] = board[r][c];
    }
  }
  return res;
}

export function moveBoard2048(
  board: Board2048,
  dir: Direction2048
): {
  board: Board2048;
  gained: number;
  mergedCount: number;
  moved: boolean;
} {
  // Normalize direction to 'left' using clockwise rotations
  const rotCount =
    dir === 'left' ? 0 : dir === 'down' ? 1 : dir === 'right' ? 2 : 3;
  let working = cloneBoard(board);
  for (let i = 0; i < rotCount; i++) {
    working = rotateClockwise(working);
  }

  let totalGained = 0;
  let totalMerges = 0;
  let anyMoved = false;

  const shifted = working.map((row) => {
    const res = slideLineLeft(row);
    totalGained += res.gained;
    totalMerges += res.mergedCount;
    if (res.moved) anyMoved = true;
    return res.line;
  });

  // Rotate back
  let result = shifted;
  const backRot = (4 - rotCount) % 4;
  for (let i = 0; i < backRot; i++) {
    result = rotateClockwise(result);
  }

  return {
    board: result,
    gained: totalGained,
    mergedCount: totalMerges,
    moved: anyMoved,
  };
}

export function getMaxTile(board: Board2048): number {
  let max = 0;
  for (const row of board) {
    for (const val of row) {
      if (val > max) max = val;
    }
  }
  return max;
}

export function canMove2048(board: Board2048): boolean {
  const n = board.length;
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      const val = board[r][c];
      if (val === 0) return true;
      if (c + 1 < n && board[r][c + 1] === val) return true;
      if (r + 1 < n && board[r + 1][c] === val) return true;
    }
  }
  return false;
}
