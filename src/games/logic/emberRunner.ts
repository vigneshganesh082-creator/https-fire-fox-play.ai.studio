export interface RectBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

export const RUNNER_WORLD_WIDTH = 860;
export const RUNNER_WORLD_HEIGHT = 400;
export const RUNNER_GROUND_Y = 328;
export const RUNNER_GRAVITY = 2150;
export const RUNNER_JUMP_VELOCITY = -730;
export const RUNNER_COYOTE_TIME = 0.095;
export const RUNNER_JUMP_BUFFER = 0.12;

export function getRunnerSpeed(elapsedSec: number): number {
  // Opening 10s are approachable (~310 -> 370), capping at 690
  return Math.min(690, 310 + elapsedSec * 7.8);
}

export function getSpawnIntervalRange(elapsedSec: number): [number, number] {
  const factor = Math.max(0.54, 1 - elapsedSec * 0.012);
  return [1.05 * factor, 1.85 * factor];
}

export function boxesOverlap(a: RectBox, b: RectBox, pad = 0): boolean {
  return (
    a.x + pad < b.x + b.w - pad &&
    a.x + a.w - pad > b.x + pad &&
    a.y + pad < b.y + b.h - pad &&
    a.y + a.h - pad > b.y + pad
  );
}

export function getFoxHitbox(
  foxX: number,
  foxBottomY: number,
  ducking: boolean
): RectBox {
  if (ducking) {
    return {
      x: foxX + 6,
      y: foxBottomY - 30,
      w: 44,
      h: 26,
    };
  }
  return {
    x: foxX + 8,
    y: foxBottomY - 46,
    w: 36,
    h: 42,
  };
}

export function computeRunnerScore(distanceMeters: number, embersCollected: number): number {
  return Math.round(distanceMeters + embersCollected * 25);
}
