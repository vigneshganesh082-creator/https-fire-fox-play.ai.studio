import { useCallback, useEffect, useRef, useState } from 'react';
import { Play, Pause, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import {
  STACK_BASE_WIDTH,
  STACK_WORLD_WIDTH,
  evaluateStackDrop,
  getSlabPalette,
  getStackSpeed,
  type StackBlock,
} from './logic/tileStack';
import { sfx, isSoundMuted, toggleSoundMute } from '../utils/sound';
import type { GameRuntimePhase } from '../types/arcade';

interface MiniGameProps {
  bestScore: number | null;
  autoStart?: boolean;
  onScoreRecorded: (score: number, detail: string) => void;
}

interface Shard {
  x: number;
  y: number;
  width: number;
  vy: number;
  vx: number;
  floor: number;
  alpha: number;
}

const WORLD_W = STACK_WORLD_WIDTH;
const WORLD_H = 480;
const BLOCK_H = 26;
const BASE_Y = 416;

export default function TileStackGame({
  bestScore,
  autoStart = false,
  onScoreRecorded,
}: MiniGameProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const onScoreRef = useRef(onScoreRecorded);
  onScoreRef.current = onScoreRecorded;

  const [phase, setPhase] = useState<GameRuntimePhase>(autoStart ? 'playing' : 'title');
  const [floors, setFloors] = useState(0);
  const [combo, setCombo] = useState(0);
  const [finalStats, setFinalStats] = useState<{ floors: number; perfects: number } | null>(null);
  const [muted, setMuted] = useState(() => isSoundMuted());

  const phaseRef = useRef<GameRuntimePhase>(phase);
  phaseRef.current = phase;

  const simRef = useRef({
    blocks: [{ x: (WORLD_W - STACK_BASE_WIDTH) / 2, width: STACK_BASE_WIDTH, floor: 0 }] as StackBlock[],
    movingX: 20,
    movingDir: 1,
    movingWidth: STACK_BASE_WIDTH,
    cameraY: 0,
    targetCameraY: 0,
    combo: 0,
    perfectCount: 0,
    flashFloor: -1,
    flashTimer: 0,
    feedbackText: '',
    feedbackTimer: 0,
    shards: [] as Shard[],
    trauma: 0,
  });

  const startNewGame = useCallback(() => {
    const s = simRef.current;
    s.blocks = [{ x: (WORLD_W - STACK_BASE_WIDTH) / 2, width: STACK_BASE_WIDTH, floor: 0 }];
    s.movingX = 24;
    s.movingDir = 1;
    s.movingWidth = STACK_BASE_WIDTH;
    s.cameraY = 0;
    s.targetCameraY = 0;
    s.combo = 0;
    s.perfectCount = 0;
    s.flashFloor = -1;
    s.flashTimer = 0;
    s.feedbackText = '';
    s.feedbackTimer = 0;
    s.shards = [];
    s.trauma = 0;
    setFloors(0);
    setCombo(0);
    setFinalStats(null);
    phaseRef.current = 'playing';
    document.body.dataset.state = 'playing';
    setPhase('playing');
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  }, []);

  const dropCurrentBlock = useCallback(() => {
    if (phaseRef.current !== 'playing') return;
    const s = simRef.current;
    const prev = s.blocks[s.blocks.length - 1];
    const outcome = evaluateStackDrop(prev, s.movingX, s.movingWidth, s.combo);

    if (outcome.missed || !outcome.placed) {
      if (outcome.shard) {
        s.shards.push({
          x: outcome.shard.x,
          y: BASE_Y - (prev.floor + 1) * BLOCK_H + s.cameraY,
          width: outcome.shard.width,
          vy: -40,
          vx: outcome.shard.side === 'left' ? -50 : 50,
          floor: prev.floor + 1,
          alpha: 1,
        });
      }
      s.trauma = 0.7;
      sfx.hit();
      const score = prev.floor;
      phaseRef.current = 'gameover';
      document.body.dataset.state = 'gameover';
      setPhase('gameover');
      setFinalStats({ floors: score, perfects: s.perfectCount });
      onScoreRef.current(score, `${s.perfectCount} perfect snap${s.perfectCount === 1 ? '' : 's'}`);
      return;
    }

    s.blocks.push(outcome.placed);
    s.combo = outcome.nextCombo;
    s.movingWidth = outcome.nextWidth;
    s.movingX = s.movingDir > 0 ? WORLD_W - s.movingWidth - 18 : 18;
    s.movingDir *= -1;
    s.targetCameraY = Math.max(0, (outcome.placed.floor - 6) * BLOCK_H);

    if (outcome.perfect) {
      s.perfectCount += 1;
      s.flashFloor = outcome.placed.floor;
      s.flashTimer = 0.35;
      s.feedbackText = outcome.nextCombo > 1 ? `Perfect x${outcome.nextCombo}` : 'Perfect!';
      s.feedbackTimer = 0.75;
      sfx.stackPerfect(outcome.nextCombo);
    } else if (outcome.shard) {
      s.shards.push({
        x: outcome.shard.x,
        y: BASE_Y - outcome.placed.floor * BLOCK_H + s.cameraY,
        width: outcome.shard.width,
        vy: -30,
        vx: outcome.shard.side === 'left' ? -60 : 60,
        floor: outcome.placed.floor,
        alpha: 1,
      });
      sfx.stackDrop(outcome.placed.floor);
    }

    setFloors(outcome.placed.floor);
    setCombo(outcome.nextCombo);
  }, []);

  const togglePause = useCallback(() => {
    if (phaseRef.current === 'playing') {
      phaseRef.current = 'paused';
      document.body.dataset.state = 'paused';
      setPhase('paused');
    } else if (phaseRef.current === 'paused') {
      phaseRef.current = 'playing';
      document.body.dataset.state = 'playing';
      setPhase('playing');
    }
  }, []);

  useEffect(() => {
    document.body.dataset.state = phase;
  }, [phase]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowDown' || e.code === 'Enter') {
        e.preventDefault();
        if (phaseRef.current === 'title' || phaseRef.current === 'gameover') {
          startNewGame();
          return;
        }
        if (phaseRef.current === 'playing' && !e.repeat) {
          dropCurrentBlock();
        }
      } else if (e.code === 'KeyP' || e.code === 'Escape') {
        if (phaseRef.current === 'playing' || phaseRef.current === 'paused') {
          e.preventDefault();
          togglePause();
        }
      } else if (e.code === 'KeyM') {
        setMuted(toggleSoundMute());
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [dropCurrentBlock, startNewGame, togglePause]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let last = performance.now();

    const drawSlab = (x: number, y: number, w: number, floor: number, highlight = false) => {
      const pal = getSlabPalette(floor);
      const depth = 10;

      // Top angled lip
      ctx.fillStyle = highlight ? '#FFFFFF' : pal.top;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + depth, y - depth * 0.6);
      ctx.lineTo(x + w + depth, y - depth * 0.6);
      ctx.lineTo(x + w, y);
      ctx.closePath();
      ctx.fill();

      // Front face
      ctx.fillStyle = highlight ? '#FEF3C7' : pal.front;
      ctx.fillRect(x, y, w, BLOCK_H);

      // Right bevel face
      ctx.fillStyle = pal.side;
      ctx.beginPath();
      ctx.moveTo(x + w, y);
      ctx.lineTo(x + w + depth, y - depth * 0.6);
      ctx.lineTo(x + w + depth, y + BLOCK_H - depth * 0.6);
      ctx.lineTo(x + w, y + BLOCK_H);
      ctx.closePath();
      ctx.fill();
    };

    const loop = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const s = simRef.current;

      if (phaseRef.current === 'playing') {
        const currentFloor = s.blocks.length;
        const speed = getStackSpeed(currentFloor);
        s.movingX += s.movingDir * speed * dt;
        const maxBound = WORLD_W - s.movingWidth - 16;
        if (s.movingX >= maxBound) {
          s.movingX = maxBound;
          s.movingDir = -1;
        } else if (s.movingX <= 16) {
          s.movingX = 16;
          s.movingDir = 1;
        }
      }

      s.cameraY += (s.targetCameraY - s.cameraY) * Math.min(1, dt * 8);
      s.flashTimer = Math.max(0, s.flashTimer - dt);
      s.feedbackTimer = Math.max(0, s.feedbackTimer - dt);
      s.trauma = Math.max(0, s.trauma - dt * 2.5);

      for (const shard of s.shards) {
        shard.x += shard.vx * dt;
        shard.y += shard.vy * dt;
        shard.vy += 680 * dt;
        shard.alpha = Math.max(0, shard.alpha - dt * 1.15);
      }
      s.shards = s.shards.filter((sh) => sh.alpha > 0.02);

      // Render background
      const grad = ctx.createLinearGradient(0, 0, 0, WORLD_H);
      grad.addColorStop(0, '#0F172A');
      grad.addColorStop(1, '#1E293B');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, WORLD_W, WORLD_H);

      // Subtle architectural grid lines
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.07)';
      ctx.lineWidth = 1;
      for (let gx = 40; gx < WORLD_W; gx += 40) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, WORLD_H);
        ctx.stroke();
      }

      const sx = (Math.random() * 2 - 1) * s.trauma * s.trauma * 7;
      const sy = (Math.random() * 2 - 1) * s.trauma * s.trauma * 7;
      ctx.save();
      ctx.translate(sx, sy);

      // Draw placed tower
      for (const block of s.blocks) {
        const y = BASE_Y - block.floor * BLOCK_H + s.cameraY;
        if (y > WORLD_H + 40) continue;
        const isFlashing = block.floor === s.flashFloor && s.flashTimer > 0;
        drawSlab(block.x, y, block.width, block.floor, isFlashing);
      }

      // Active moving slab
      if (phaseRef.current === 'playing' || phaseRef.current === 'paused') {
        const nextFloor = s.blocks.length;
        const my = BASE_Y - nextFloor * BLOCK_H + s.cameraY;
        drawSlab(s.movingX, my, s.movingWidth, nextFloor, false);
      }

      // Falling sliced shards
      for (const sh of s.shards) {
        ctx.globalAlpha = sh.alpha;
        drawSlab(sh.x, sh.y, sh.width, sh.floor, false);
      }
      ctx.globalAlpha = 1;

      // Floating perfect feedback
      if (s.feedbackTimer > 0 && s.feedbackText) {
        ctx.globalAlpha = Math.min(1, s.feedbackTimer * 2);
        ctx.font = '700 20px "Bricolage Grotesque", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#FEF3C7';
        ctx.fillText(s.feedbackText, WORLD_W / 2, 118 - (0.75 - s.feedbackTimer) * 28);
        ctx.globalAlpha = 1;
      }

      ctx.restore();
      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <div className="relative w-full h-full flex items-center justify-center bg-[#0F172A] select-none overflow-hidden">
      <div className="relative w-full max-w-[420px] aspect-[420/480] rounded-lg overflow-hidden shadow-2xl border border-slate-700/60 bg-[#0F172A]">
        <canvas
          ref={canvasRef}
          width={WORLD_W}
          height={WORLD_H}
          data-testid="tile-stack-canvas"
          onPointerDown={() => {
            if (phase === 'playing') dropCurrentBlock();
          }}
          className="w-full h-full block cursor-pointer touch-none"
        />

        {phase !== 'title' && (
          <div className="pointer-events-none absolute top-4 left-5 right-5 flex items-start justify-between">
            <div>
              <div className="text-[11px] font-medium tracking-wider text-slate-300/80 uppercase">Floors</div>
              <div className="font-mono-num text-4xl font-bold text-white game-stroke-text leading-none">
                {floors}
              </div>
              {combo > 1 && (
                <div className="mt-1 text-xs font-semibold text-amber-300">
                  Combo x{combo}
                </div>
              )}
            </div>
            <div className="pointer-events-auto flex items-center gap-2">
              {bestScore !== null && (
                <div className="text-right mr-1">
                  <div className="text-[10px] text-slate-400 uppercase">Best</div>
                  <div className="font-mono-num text-sm font-bold text-slate-200">{bestScore}</div>
                </div>
              )}
              <button
                type="button"
                tabIndex={-1}
                aria-label={muted ? 'Unmute audio' : 'Mute audio'}
                onClick={(e) => {
                  e.currentTarget.blur();
                  setMuted(toggleSoundMute());
                }}
                className="w-9 h-9 rounded-md bg-slate-900/85 border border-slate-700 text-slate-100 hover:bg-slate-800 flex items-center justify-center"
              >
                {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <button
                type="button"
                tabIndex={-1}
                aria-label={phase === 'paused' ? 'Resume game' : 'Pause game'}
                onClick={(e) => {
                  e.currentTarget.blur();
                  togglePause();
                }}
                className="w-9 h-9 rounded-md bg-slate-900/85 border border-slate-700 text-slate-100 hover:bg-slate-800 flex items-center justify-center"
              >
                {phase === 'paused' ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
              </button>
            </div>
          </div>
        )}

        {phase === 'title' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-8 bg-[#0F172A]/82">
            <h3 className="font-display text-4xl font-bold text-white tracking-tight">Tile Stack</h3>
            <p className="mt-2 text-sm text-slate-300 leading-relaxed max-w-xs">
              Drop each moving slab directly over the tower. Hit five perfect alignments in a row to widen the slab.
            </p>
            <button
              type="button"
              data-start="true"
              onClick={startNewGame}
              className="mt-6 inline-flex items-center gap-2 px-6 py-3 bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold rounded-md transition-colors"
            >
              <Play className="w-4 h-4 fill-current" />
              Start Stacking
            </button>
            <p className="mt-5 text-xs text-slate-400">Space / Click Drop · Esc Pause</p>
          </div>
        )}

        {phase === 'paused' && (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-950/70">
            <div className="bg-[#182235] border border-slate-600/70 rounded-lg px-7 py-6 text-center max-w-xs w-full">
              <h3 className="font-display text-2xl font-bold text-white">Paused</h3>
              <p className="mt-1 text-sm text-slate-300">{floors} floors built</p>
              <div className="mt-5 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={togglePause}
                  className="w-full py-2.5 bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold rounded-md"
                >
                  Resume
                </button>
                <button
                  type="button"
                  onClick={startNewGame}
                  className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-100 text-sm font-medium rounded-md"
                >
                  Restart
                </button>
              </div>
            </div>
          </div>
        )}

        {phase === 'gameover' && finalStats && (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-950/75">
            <div className="bg-[#182235] border border-slate-600/70 rounded-lg px-7 py-6 text-center max-w-xs w-full">
              <h3 className="font-display text-2xl font-bold text-white">Tower Complete</h3>
              <p className="mt-1 text-xs text-amber-300 font-medium">Saved to Score History</p>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="bg-slate-900/75 rounded-md py-3 px-2">
                  <div className="text-[11px] text-slate-400">Floors</div>
                  <div className="font-mono-num text-2xl font-bold text-white">{finalStats.floors}</div>
                </div>
                <div className="bg-slate-900/75 rounded-md py-3 px-2">
                  <div className="text-[11px] text-slate-400">Perfects</div>
                  <div className="font-mono-num text-2xl font-bold text-amber-300">{finalStats.perfects}</div>
                </div>
              </div>
              <button
                type="button"
                data-start="true"
                onClick={startNewGame}
                className="mt-5 w-full inline-flex items-center justify-center gap-2 py-2.5 bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold rounded-md transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                Play Again
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
