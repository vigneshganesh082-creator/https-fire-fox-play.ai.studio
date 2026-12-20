export interface GridPoint {
  x: number;
  y: number;
}

export type SnakeDir = 'up' | 'down' | 'left' | 'right';

export interface SnakeState {
  cols: number;
  rows: number;
  segments: GridPoint[];
  dir: SnakeDir;
  queuedDir: SnakeDir;
  food: GridPoint;
  bonusFood: { pos: GridPoint; ttl: number } | null;
  score: number;
  berries: number;
  gameOver: boolean;
  ateFood: boolean;
  ateBonus: boolean;
}

export const SNAKE_COLS = 20;
export const SNAKE_ROWS = 14;

export function isOppositeDir(a: SnakeDir, b: SnakeDir): boolean {
  return (
    (a === 'up' && b === 'down') ||
    (a === 'down' && b === 'up') ||
    (a === 'left' && b === 'right') ||
    (a === 'right' && b === 'left')
  );
}

export function getSnakeStepMs(berries: number): number {
  // Starts breezy at 150ms per step, speeds up smoothly down to 72ms floor
  return Math.max(72, 150 - berries * 4);
}

export function spawnFreeCell(
  cols: number,
  rows: number,
  occupied: GridPoint[],
  rng: () => number = Math.random
): GridPoint {
  const used = new Set(occupied.map((p) => `${p.x},${p.y}`));
  const free: GridPoint[] = [];
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      if (!used.has(`${x},${y}`)) free.push({ x, y });
    }
  }
  if (free.length === 0) return { x: 0, y: 0 };
  return free[Math.floor(rng() * free.length)];
}

export function createInitialSnakeState(
  cols = SNAKE_COLS,
  rows = SNAKE_ROWS,
  rng: () => number = Math.random
): SnakeState {
  const midX = Math.floor(cols / 2);
  const midY = Math.floor(rows / 2);
  const segments: GridPoint[] = [
    { x: midX, y: midY },
    { x: midX - 1, y: midY },
    { x: midX - 2, y: midY },
  ];
  return {
    cols,
    rows,
    segments,
    dir: 'right',
    queuedDir: 'right',
    food: spawnFreeCell(cols, rows, segments, rng),
    bonusFood: null,
    score: 0,
    berries: 0,
    gameOver: false,
    ateFood: false,
    ateBonus: false,
  };
}

export function queueSnakeDirection(state: SnakeState, next: SnakeDir): SnakeState {
  if (isOppositeDir(state.dir, next)) return state;
  return { ...state, queuedDir: next };
}

export function stepSnakeState(
  state: SnakeState,
  rng: () => number = Math.random
): SnakeState {
  if (state.gameOver) return state;

  const dir = isOppositeDir(state.dir, state.queuedDir) ? state.dir : state.queuedDir;
  const head = state.segments[0];
  const nextHead: GridPoint = {
    x: head.x + (dir === 'right' ? 1 : dir === 'left' ? -1 : 0),
    y: head.y + (dir === 'down' ? 1 : dir === 'up' ? -1 : 0),
  };

  // Wall collision
  if (
    nextHead.x < 0 ||
    nextHead.x >= state.cols ||
    nextHead.y < 0 ||
    nextHead.y >= state.rows
  ) {
    return { ...state, dir, gameOver: true, ateFood: false, ateBonus: false };
  }

  const ateFood = nextHead.x === state.food.x && nextHead.y === state.food.y;
  const ateBonus =
    state.bonusFood !== null &&
    nextHead.x === state.bonusFood.pos.x &&
    nextHead.y === state.bonusFood.pos.y;

  // Tail moves away unless eating
  const bodyToCheck = ateFood || ateBonus ? state.segments : state.segments.slice(0, -1);
  if (bodyToCheck.some((s) => s.x === nextHead.x && s.y === nextHead.y)) {
    return { ...state, dir, gameOver: true, ateFood: false, ateBonus: false };
  }

  const nextSegments = [
    nextHead,
    ...(ateFood || ateBonus ? state.segments : state.segments.slice(0, -1)),
  ];

  let score = state.score;
  let berries = state.berries;
  let food = state.food;
  let bonusFood = state.bonusFood ? { ...state.bonusFood, ttl: state.bonusFood.ttl - 1 } : null;

  if (bonusFood && bonusFood.ttl <= 0) bonusFood = null;

  if (ateFood) {
    berries += 1;
    score += 10 + Math.floor(berries / 5) * 5;
    food = spawnFreeCell(state.cols, state.rows, nextSegments, rng);
    if (berries % 5 === 0 && !bonusFood) {
      bonusFood = {
        pos: spawnFreeCell(state.cols, state.rows, [...nextSegments, food], rng),
        ttl: 34,
      };
    }
  }

  if (ateBonus) {
    score += 45;
    bonusFood = null;
  }

  return {
    ...state,
    segments: nextSegments,
    dir,
    queuedDir: dir,
    food,
    bonusFood,
    score,
    berries,
    ateFood,
    ateBonus,
  };
}
