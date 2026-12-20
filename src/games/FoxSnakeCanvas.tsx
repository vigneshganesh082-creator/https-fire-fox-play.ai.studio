import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  SNAKE_COLS,
  SNAKE_ROWS,
  createInitialSnakeState,
  getSnakeStepMs,
  queueSnakeDirection,
  stepSnakeState,
  type SnakeDir,
  type SnakeState,
} from './logic/foxSnake';
import { isSoundMuted, sfx, toggleSoundMute } from '../utils/sound';
import type { GameRuntimePhase } from '../types/arcade';

interface FoxSnakeCanvasProps {
  bestScore: number | null;
  onScoreRecorded: (score: number, detail: string) => void;
  embedded?: boolean;
}

const CELL = 26;
const CANVAS_W = SNAKE_COLS * CELL;
const CANVAS_H = SNAKE_ROWS * CELL;

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
}

export default function FoxSnakeCanvas({
  bestScore,
  onScoreRecorded,
  embedded = true,
}: FoxSnakeCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const onScoreRef = useRef(onScoreRecorded);
  onScoreRef.current = onScoreRecorded;

  const [phase, setPhase] = useState<GameRuntimePhase>('title');
  const [score, setScore] = useState(0);
  const [berries, setBerries] = useState(0);
  const [muted, setMuted] = useState(() => isSoundMuted());
  const [finalStats, setFinalStats] = useState<{ score: number; berries: number; length: number } | null>(null);

  const phaseRef = useRef<GameRuntimePhase>('title');
  phaseRef.current = phase;

  const stateRef = useRef<SnakeState>(createInitialSnakeState());
  const accumRef = useRef(0);
  const particlesRef = useRef<Particle[]>([]);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const spawnBurst = useCallback((gx: number, gy: number, color: string, count = 10) => {
    const cx = gx * CELL + CELL / 2;
    const cy = gy * CELL + CELL / 2;
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 45 + Math.random() * 110;
      particlesRef.current.push({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 0,
        maxLife: 0.3 + Math.random() * 0.25,
        color,
      });
    }
  }, []);

  const startGame = useCallback(() => {
    stateRef.current = createInitialSnakeState();
    accumRef.current = 0;
    particlesRef.current = [];
    setScore(0);
    setBerries(0);
    setFinalStats(null);
    phaseRef.current = 'playing';
    setPhase('playing');
    if (!embedded) document.body.dataset.state = 'playing';
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  }, [embedded]);

  const togglePause = useCallback(() => {
    if (phaseRef.current === 'playing') {
      phaseRef.current = 'paused';
      setPhase('paused');
      if (!embedded) document.body.dataset.state = 'paused';
    } else if (phaseRef.current === 'paused') {
      phaseRef.current = 'playing';
      setPhase('playing');
      if (!embedded) document.body.dataset.state = 'playing';
    }
  }, [embedded]);

  const steer = useCallback((dir: SnakeDir) => {
    if (phaseRef.current === 'playing') {
      stateRef.current = queueSnakeDirection(stateRef.current, dir);
    }
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (phaseRef.current !== 'playing' && phaseRef.current !== 'paused') {
        return;
      }
      if (e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        steer('up');
      } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        e.preventDefault();
        steer('down');
      } else if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        e.preventDefault();
        steer('left');
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        e.preventDefault();
        steer('right');
      } else if (e.code === 'KeyP' || e.code === 'Escape') {
        e.preventDefault();
        togglePause();
      } else if (e.code === 'KeyM') {
        setMuted(toggleSoundMute());
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [steer, togglePause]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let last = performance.now();

    const draw = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      if (phaseRef.current === 'playing') {
        const stepSec = getSnakeStepMs(stateRef.current.berries) / 1000;
        accumRef.current += dt;
        while (accumRef.current >= stepSec && phaseRef.current === 'playing') {
          accumRef.current -= stepSec;
          const prevHead = stateRef.current.segments[0];
          const next = stepSnakeState(stateRef.current);
          stateRef.current = next;

          if (next.ateFood) {
            spawnBurst(next.segments[0].x, next.segments[0].y, '#FB923C', 10);
            sfx.pickup();
            setScore(next.score);
            setBerries(next.berries);
          }
          if (next.ateBonus) {
            spawnBurst(next.segments[0].x, next.segments[0].y, '#FBBF24', 18);
            sfx.victory();
            setScore(next.score);
          }
          if (next.gameOver) {
            spawnBurst(prevHead.x, prevHead.y, '#EF4444', 20);
            sfx.hit();
            phaseRef.current = 'gameover';
            setPhase('gameover');
            if (!embedded) document.body.dataset.state = 'gameover';
            setFinalStats({
              score: next.score,
              berries: next.berries,
              length: next.segments.length,
            });
            if (next.score > 0) {
              onScoreRef.current(
                next.score,
                `${next.berries} berries · Length ${next.segments.length}`
              );
            }
          }
        }
      }

      // Tick particles
      for (const p of particlesRef.current) {
        p.life += dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      }
      particlesRef.current = particlesRef.current.filter((p) => p.life < p.maxLife);

      // Background checkerboard
      const s = stateRef.current;
      for (let y = 0; y < SNAKE_ROWS; y++) {
        for (let x = 0; x < SNAKE_COLS; x++) {
          ctx.fillStyle = (x + y) % 2 === 0 ? '#111827' : '#151E30';
          ctx.fillRect(x * CELL, y * CELL, CELL, CELL);
        }
      }

      // Ember Berry food
      const fx = s.food.x * CELL + CELL / 2;
      const fy = s.food.y * CELL + CELL / 2;
      const pulse = 1 + Math.sin(now * 0.008) * 0.1;
      ctx.fillStyle = 'rgba(249, 115, 22, 0.25)';
      ctx.beginPath();
      ctx.arc(fx, fy, 11 * pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#EA580C';
      ctx.beginPath();
      ctx.arc(fx, fy, 7.5 * pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFEDD5';
      ctx.beginPath();
      ctx.arc(fx - 2.2, fy - 2.2, 2.2, 0, Math.PI * 2);
      ctx.fill();

      // Golden bonus orb
      if (s.bonusFood) {
        const bx = s.bonusFood.pos.x * CELL + CELL / 2;
        const by = s.bonusFood.pos.y * CELL + CELL / 2;
        ctx.fillStyle = 'rgba(251, 191, 36, 0.3)';
        ctx.beginPath();
        ctx.arc(bx, by, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FBBF24';
        ctx.beginPath();
        ctx.moveTo(bx, by - 9);
        ctx.lineTo(bx + 8, by);
        ctx.lineTo(bx, by + 9);
        ctx.lineTo(bx - 8, by);
        ctx.closePath();
        ctx.fill();
      }

      // Snake segments (fox orange head transitioning to warm amber tail)
      for (let i = s.segments.length - 1; i >= 0; i--) {
        const seg = s.segments[i];
        const px = seg.x * CELL + 2;
        const py = seg.y * CELL + 2;
        const size = CELL - 4;
        if (i === 0) {
          ctx.fillStyle = s.gameOver ? '#EF4444' : '#F97316';
          ctx.beginPath();
          ctx.roundRect(px, py, size, size, 6);
          ctx.fill();

          // Cute fox eyes following direction
          ctx.fillStyle = '#0F172A';
          const ex = s.dir === 'right' ? 14 : s.dir === 'left' ? 5 : 6;
          const ey = s.dir === 'down' ? 14 : s.dir === 'up' ? 5 : 6;
          ctx.beginPath();
          ctx.arc(px + ex, py + ey, 2.1, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.arc(
            px + (s.dir === 'up' || s.dir === 'down' ? 16 : ex),
            py + (s.dir === 'left' || s.dir === 'right' ? 16 : ey),
            2.1,
            0,
            Math.PI * 2
          );
          ctx.fill();
        } else {
          const ratio = i / Math.max(1, s.segments.length);
          ctx.fillStyle = i === s.segments.length - 1 ? '#FEF3C7' : ratio < 0.45 ? '#FB923C' : '#D97706';
          ctx.beginPath();
          ctx.roundRect(px + 1, py + 1, size - 2, size - 2, 5);
          ctx.fill();
        }
      }

      // Particles
      for (const p of particlesRef.current) {
        const alpha = 1 - p.life / p.maxLife;
        ctx.globalAlpha = Math.max(0, alpha);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3 * alpha + 1, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      rafRef.current = requestAnimationFrame(draw);
    };

    rafRef.current = requestAnimationFrame(draw);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [embedded, spawnBurst]);

  return (
    <div className="w-full max-w-[540px] mx-auto select-none">
      {/* Live Score Strip */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-baseline gap-6">
          <div>
            <div className={`text-[11px] font-medium uppercase tracking-wider ${embedded ? 'text-[#525866]' : 'text-slate-400'}`}>
              Score
            </div>
            <div
              data-testid="fox-snake-score"
              className={`font-mono-num text-2xl font-bold leading-none ${embedded ? 'text-[#111318]' : 'text-white'}`}
            >
              {score}
            </div>
          </div>
          <div>
            <div className={`text-[11px] font-medium uppercase tracking-wider ${embedded ? 'text-[#525866]' : 'text-slate-400'}`}>
              Berries
            </div>
            <div className={`font-mono-num text-xl font-semibold leading-none ${embedded ? 'text-[#EA580C]' : 'text-amber-300'}`}>
              {berries}
            </div>
          </div>
          <div>
            <div className={`text-[11px] font-medium uppercase tracking-wider ${embedded ? 'text-[#525866]' : 'text-slate-400'}`}>
              Best
            </div>
            <div className={`font-mono-num text-xl font-semibold leading-none ${embedded ? 'text-[#111318]' : 'text-slate-200'}`}>
              {Math.max(bestScore ?? 0, score)}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            tabIndex={-1}
            aria-label={muted ? 'Unmute snake sound' : 'Mute snake sound'}
            onClick={(e) => {
              e.currentTarget.blur();
              setMuted(toggleSoundMute());
            }}
            className={`w-9 h-9 rounded-md border flex items-center justify-center transition-colors ${
              embedded
                ? 'bg-white border-[#E4E7EC] text-[#111318] hover:bg-slate-50'
                : 'bg-slate-800 border-slate-700 text-white hover:bg-slate-700'
            }`}
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
          {(phase === 'playing' || phase === 'paused') && (
            <button
              type="button"
              tabIndex={-1}
              aria-label={phase === 'paused' ? 'Resume Fox Snake' : 'Pause Fox Snake'}
              onClick={(e) => {
                e.currentTarget.blur();
                togglePause();
              }}
              className={`w-9 h-9 rounded-md border flex items-center justify-center transition-colors ${
                embedded
                  ? 'bg-white border-[#E4E7EC] text-[#111318] hover:bg-slate-50'
                  : 'bg-slate-800 border-slate-700 text-white hover:bg-slate-700'
              }`}
            >
              {phase === 'paused' ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
            </button>
          )}
        </div>
      </div>

      {/* Canvas Container */}
      <div
        className="relative rounded-xl overflow-hidden border border-slate-800 shadow-lg bg-[#111827] aspect-[520/364] touch-none"
        onTouchStart={(e) => {
          const t = e.touches[0];
          touchStartRef.current = { x: t.clientX, y: t.clientY };
        }}
        onTouchEnd={(e) => {
          if (!touchStartRef.current) return;
          const t = e.changedTouches[0];
          const dx = t.clientX - touchStartRef.current.x;
          const dy = t.clientY - touchStartRef.current.y;
          touchStartRef.current = null;
          if (Math.abs(dx) < 20 && Math.abs(dy) < 20) return;
          if (Math.abs(dx) > Math.abs(dy)) steer(dx > 0 ? 'right' : 'left');
          else steer(dy > 0 ? 'down' : 'up');
        }}
      >
        <canvas
          ref={canvasRef}
          width={CANVAS_W}
          height={CANVAS_H}
          data-testid="fox-snake-canvas"
          className="w-full h-full block"
        />

        {phase === 'title' && (
          <div className="absolute inset-0 bg-[#0F172A]/82 flex flex-col items-center justify-center text-center px-6">
            <h3 className="font-display text-3xl font-bold text-white">Fox Snake</h3>
            <p className="mt-1.5 text-sm text-slate-300 max-w-xs">
              Eat ember berries to grow your trail. Every fifth berry drops a golden bonus orb.
            </p>
            <button
              type="button"
              onClick={startGame}
              className="mt-5 inline-flex items-center gap-2 px-6 py-2.5 bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold rounded-md transition-colors"
            >
              <Play className="w-4 h-4 fill-current" />
              Play Snake
            </button>
          </div>
        )}

        {phase === 'paused' && (
          <div className="absolute inset-0 bg-[#0F172A]/78 flex flex-col items-center justify-center text-center px-6">
            <h3 className="font-display text-2xl font-bold text-white">Paused</h3>
            <button
              type="button"
              onClick={togglePause}
              className="mt-4 px-5 py-2.5 bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold rounded-md"
            >
              Resume
            </button>
          </div>
        )}

        {phase === 'gameover' && finalStats && (
          <div className="absolute inset-0 bg-[#0F172A]/88 flex flex-col items-center justify-center text-center px-6">
            <div className="text-xs font-medium text-amber-300">
              {finalStats.score > 0 ? 'Saved to Score History' : 'Grab a berry to record a score'}
            </div>
            <div className="mt-1 font-mono-num text-5xl font-bold text-white">{finalStats.score}</div>
            <div className="mt-1 text-sm text-slate-300">
              {finalStats.berries} berries · Length {finalStats.length}
            </div>
            <button
              type="button"
              onClick={startGame}
              className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold rounded-md transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              Play Again
            </button>
          </div>
        )}
      </div>

      {/* Controls row + tactile D-pad for touch/mouse */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <p className={`text-xs ${embedded ? 'text-[#525866]' : 'text-slate-400'}`}>
          Arrow Keys or WASD to steer · Swipe on touch · P to pause
        </p>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            aria-label="Steer snake left"
            onClick={() => steer('left')}
            className={`w-9 h-9 rounded-md border flex items-center justify-center ${
              embedded
                ? 'bg-white border-[#E4E7EC] text-[#111318] hover:bg-slate-50'
                : 'bg-slate-800 border-slate-700 text-white hover:bg-slate-700'
            }`}
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            aria-label="Steer snake up"
            onClick={() => steer('up')}
            className={`w-9 h-9 rounded-md border flex items-center justify-center ${
              embedded
                ? 'bg-white border-[#E4E7EC] text-[#111318] hover:bg-slate-50'
                : 'bg-slate-800 border-slate-700 text-white hover:bg-slate-700'
            }`}
          >
            <ArrowUp className="w-4 h-4" />
          </button>
          <button
            type="button"
            aria-label="Steer snake down"
            onClick={() => steer('down')}
            className={`w-9 h-9 rounded-md border flex items-center justify-center ${
              embedded
                ? 'bg-white border-[#E4E7EC] text-[#111318] hover:bg-slate-50'
                : 'bg-slate-800 border-slate-700 text-white hover:bg-slate-700'
            }`}
          >
            <ArrowDown className="w-4 h-4" />
          </button>
          <button
            type="button"
            aria-label="Steer snake right"
            onClick={() => steer('right')}
            className={`w-9 h-9 rounded-md border flex items-center justify-center ${
              embedded
                ? 'bg-white border-[#E4E7EC] text-[#111318] hover:bg-slate-50'
                : 'bg-slate-800 border-slate-700 text-white hover:bg-slate-700'
            }`}
          >
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
