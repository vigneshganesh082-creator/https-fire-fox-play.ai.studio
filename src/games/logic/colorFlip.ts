export interface FlipColorDef {
  name: string;
  hex: string;
}

export interface FlipPrompt {
  word: string;
  inkName: string;
  inkHex: string;
  isMatch: boolean;
}

export const FLIP_COLORS: FlipColorDef[] = [
  { name: 'Orange', hex: '#F97316' },
  { name: 'Sky', hex: '#38BDF8' },
  { name: 'Mint', hex: '#34D399' },
  { name: 'Rose', hex: '#FB7185' },
  { name: 'Amber', hex: '#FBBF24' },
];

export function getFlipRoundDurationMs(score: number): number {
  // Starts generous at 3200ms, ramps smoothly down to 1350ms floor
  return Math.max(1350, Math.round(3200 - Math.floor(score / 4) * 180));
}

export function generateFlipPrompt(
  rng: () => number = Math.random
): FlipPrompt {
  const wordIdx = Math.floor(rng() * FLIP_COLORS.length);
  const wantMatch = rng() < 0.5;
  let inkIdx = wordIdx;
  if (!wantMatch) {
    const offset = 1 + Math.floor(rng() * (FLIP_COLORS.length - 1));
    inkIdx = (wordIdx + offset) % FLIP_COLORS.length;
  }
  const wordDef = FLIP_COLORS[wordIdx];
  const inkDef = FLIP_COLORS[inkIdx];
  return {
    word: wordDef.name,
    inkName: inkDef.name,
    inkHex: inkDef.hex,
    isMatch: wordDef.name === inkDef.name,
  };
}

export function evaluateFlipAnswer(prompt: FlipPrompt, userSaidMatch: boolean): boolean {
  return prompt.isMatch === userSaidMatch;
}
