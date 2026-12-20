export interface StackBlock {
  x: number; // left edge in world units (0..WORLD_WIDTH)
  width: number;
  floor: number;
}

export interface SliceOutcome {
  missed: boolean;
  perfect: boolean;
  placed: StackBlock | null;
  shard: { x: number; width: number; side: 'left' | 'right' } | null;
  nextCombo: number;
  nextWidth: number;
}

export const STACK_BASE_WIDTH = 220;
export const STACK_WORLD_WIDTH = 420;
export const STACK_PERFECT_TOLERANCE = 6;
export const STACK_STREAK_REWARD_INTERVAL = 5;
export const STACK_STREAK_GROWTH = 16;

export function getStackSpeed(floor: number): number {
  // Smooth ramp from 140 px/s up to 340 px/s
  return Math.min(340, 140 + floor * 7.2);
}

export function evaluateStackDrop(
  prev: StackBlock,
  movingX: number,
  movingWidth: number,
  combo: number
): SliceOutcome {
  const delta = movingX - prev.x;

  // Perfect alignment snap within tolerance
  if (Math.abs(delta) <= STACK_PERFECT_TOLERANCE) {
    const nextCombo = combo + 1;
    let width = prev.width;
    let x = prev.x;
    if (nextCombo % STACK_STREAK_REWARD_INTERVAL === 0 && width < STACK_BASE_WIDTH) {
      const grow = Math.min(STACK_STREAK_GROWTH, STACK_BASE_WIDTH - width);
      width += grow;
      x = Math.max(20, Math.min(STACK_WORLD_WIDTH - 20 - width, x - grow / 2));
    }
    return {
      missed: false,
      perfect: true,
      placed: { x, width, floor: prev.floor + 1 },
      shard: null,
      nextCombo,
      nextWidth: width,
    };
  }

  const overlapStart = Math.max(prev.x, movingX);
  const overlapEnd = Math.min(prev.x + prev.width, movingX + movingWidth);
  const overlapWidth = overlapEnd - overlapStart;

  if (overlapWidth <= 4) {
    return {
      missed: true,
      perfect: false,
      placed: null,
      shard: {
        x: movingX,
        width: movingWidth,
        side: movingX < prev.x ? 'left' : 'right',
      },
      nextCombo: 0,
      nextWidth: 0,
    };
  }

  const shard =
    delta < 0
      ? { x: movingX, width: prev.x - movingX, side: 'left' as const }
      : {
          x: prev.x + prev.width,
          width: movingX + movingWidth - (prev.x + prev.width),
          side: 'right' as const,
        };

  return {
    missed: false,
    perfect: false,
    placed: {
      x: overlapStart,
      width: overlapWidth,
      floor: prev.floor + 1,
    },
    shard,
    nextCombo: 0,
    nextWidth: overlapWidth,
  };
}

export function getSlabPalette(floor: number): {
  top: string;
  front: string;
  side: string;
} {
  const palettes = [
    { top: '#FB923C', front: '#EA580C', side: '#C2410C' },
    { top: '#FBBF24', front: '#D97706', side: '#B45309' },
    { top: '#F8FAFC', front: '#CBD5E1', side: '#94A3B8' },
    { top: '#60A5FA', front: '#2563EB', side: '#1D4ED8' },
    { top: '#34D399', front: '#059669', side: '#047857' },
    { top: '#F472B6', front: '#DB2777', side: '#BE185D' },
  ];
  return palettes[floor % palettes.length];
}
