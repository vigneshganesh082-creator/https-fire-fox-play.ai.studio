// Procedural Web Audio API synthesizer for lightweight tactile game feedback

let audioCtx: AudioContext | null = null;
let muted = false;

const MUTE_KEY = 'firefoxplay_muted_v1';

export function isSoundMuted(): boolean {
  if (typeof window === 'undefined') return muted;
  try {
    const saved = window.localStorage.getItem(MUTE_KEY);
    if (saved !== null) muted = saved === '1';
  } catch {
    // ignore storage errors
  }
  return muted;
}

export function setSoundMuted(next: boolean): void {
  muted = next;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(MUTE_KEY, next ? '1' : '0');
    } catch {
      // ignore
    }
  }
}

export function toggleSoundMute(): boolean {
  const next = !isSoundMuted();
  setSoundMuted(next);
  return next;
}

function getContext(): AudioContext | null {
  if (muted || typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {
      // ignore autoplay block
    });
  }
  return audioCtx;
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = 'triangle',
  volume = 0.08,
  slideTo?: number,
  delay = 0
): void {
  const ctx = getContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  } catch {
    // swallow audio errors in restricted headless environments
  }
}

export const sfx = {
  jump() {
    const jitter = 0.94 + Math.random() * 0.12;
    playTone(260 * jitter, 0.13, 'triangle', 0.09, 520 * jitter);
  },
  pickup() {
    playTone(620, 0.09, 'sine', 0.08, 880);
    playTone(880, 0.11, 'sine', 0.06, 1180, 0.045);
  },
  stackDrop(combo = 0) {
    const semitone = Math.min(combo, 12);
    const freq = 280 * Math.pow(2, semitone / 12);
    playTone(freq, 0.11, 'triangle', 0.09, freq * 1.15);
  },
  stackPerfect(combo = 1) {
    const semitone = Math.min(combo, 12);
    const base = 360 * Math.pow(2, semitone / 12);
    playTone(base, 0.12, 'sine', 0.1, base * 1.25);
    playTone(base * 1.5, 0.16, 'triangle', 0.07, base * 1.5, 0.05);
  },
  merge(level = 1) {
    const freq = 240 + Math.min(level, 10) * 55;
    playTone(freq, 0.1, 'sine', 0.08, freq * 1.22);
  },
  correct() {
    playTone(520, 0.08, 'sine', 0.08, 680);
  },
  wrong() {
    playTone(210, 0.18, 'sawtooth', 0.06, 120);
  },
  ping() {
    playTone(760, 0.09, 'sine', 0.09, 980);
  },
  hit() {
    playTone(170, 0.24, 'sawtooth', 0.08, 68);
  },
  victory() {
    playTone(523.25, 0.12, 'triangle', 0.08, undefined, 0);
    playTone(659.25, 0.12, 'triangle', 0.08, undefined, 0.08);
    playTone(783.99, 0.22, 'triangle', 0.09, undefined, 0.16);
  },
};
