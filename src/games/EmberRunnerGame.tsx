import { useEffect, useRef, useState, useCallback } from 'react';
import { Play, Pause, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import {
  RUNNER_WORLD_WIDTH,
  RUNNER_WORLD_HEIGHT,
  RUNNER_GROUND_Y,
  RUNNER_GRAVITY,
  RUNNER_JUMP_VELOCITY,
  RUNNER_COYOTE_TIME,
  RUNNER_JUMP_BUFFER,
  getRunnerSpeed,
  getSpawnIntervalRange,
  boxesOverlap,
  getFoxHitbox,
  computeRunnerScore,
} from './logic/emberRunner';
import { sfx, isSoundMuted, toggleSoundMute } from '../utils/sound';
import type { GameRuntimePhase } from '../types/arcade';

interface MiniGameProps {
  bestScore: number | null;
  autoStart?: boolean;
  onScoreRecorded: (score: number, detail: string) => void;
}

interface Obstacle {
  x: number;
  y: number;
  w: number;
  h: number;
  kind: 'pillar' | 'double' | 'ember-bird';
  wingPhase: number;
}

interface EmberPickup {
  x: number;
  y: number;
  collected: boolean;
  bobPhase: number;
}

interface Particle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

const PARTICLE_POOL_SIZE = 72;

export default function EmberRunnerGame({
  bestScore,
  autoStart = false,
  onScoreRecorded,
}: MiniGameProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const onScoreRef = useRef(onScoreRecorded);
  onScoreRef.current = onScoreRecorded;

  const [phase, setPhase] = useState<GameRuntimePhase>(autoStart ? 'playing' : 'title');
  const [displayScore, setDisplayScore] = useState(0);
  const [displayEmbers, setDisplayEmbers] = useState(0);
  const [finalSnapshot, setFinalSnapshot] = useState<{ score: number; embers: number; distance: number } | null>(null);
  const [muted, setMuted] = useState(() => isSoundMuted());

  const phaseRef = useRef<GameRuntimePhase>(phase);
  phaseRef.current = phase;

  const simRef = useRef({
    elapsed: 0,
    distance: 0,
    embers: 0,
    foxX: 112,
    foxY: RUNNER_GROUND_Y,
    foxVy: 0,
    ducking: false,
    grounded: true,
    coyoteTimer: 0,
    jumpBufferTimer: 0,
    scaleX: 1,
    scaleY: 1,
    stride: 0,
    scrollOffset: 0,
    spawnTimer: 1.35,
    emberTimer: 2.2,
    hitstop: 0,
    trauma: 0,
    flashTimer: 0,
    obstacles: [] as Obstacle[],
    pickups: [] as EmberPickup[],
    particles: Array.from({ length: PARTICLE_POOL_SIZE }, (): Particle => ({
      active: false, x: 0, y: 0, vx: 0, vy: 0, life: 0, maxLife: 1, size: 3, color: '#FB923C',
    })),
    particleCursor: 0,
    lastReportedScore: 0,
    lastReportedEmbers: 0,
    jumpHeld: false,
  });

  const emitParticles = useCallback((x: number, y: number, count: number, color: string, speed = 150) => {
    const s = simRef.current;
    for (let i = 0; i < count; i++) {
      const p = s.particles[s.particleCursor];
      s.particleCursor = (s.particleCursor + 1) % PARTICLE_POOL_SIZE;
      const angle = Math.random() * Math.PI * 2;
      const mag = speed * (0.4 + Math.random() * 0.75);
      p.active = true;
      p.x = x;
      p.y = y;
      p.vx = Math.cos(angle) * mag;
      p.vy = Math.sin(angle) * mag - 45;
      p.life = 0;
      p.maxLife = 0.28 + Math.random() * 0.28;
      p.size = 2.5 + Math.random() * 3.5;
      p.color = color;
    }
  }, []);

  const resetAndStart = useCallback(() => {
    const s = simRef.current;
    s.elapsed = 0;
    s.distance = 0;
    s.embers = 0;
    s.foxY = RUNNER_GROUND_Y;
    s.foxVy = 0;
    s.ducking = false;
    s.grounded = true;
    s.coyoteTimer = 0;
    s.jumpBufferTimer = 0;
    s.scaleX = 1;
    s.scaleY = 1;
    s.stride = 0;
    s.spawnTimer = 1.45;
    s.emberTimer = 1.9;
    s.hitstop = 0;
    s.trauma = 0;
    s.flashTimer = 0;
    s.obstacles = [];
    s.pickups = [];
    s.lastReportedScore = 0;
    s.lastReportedEmbers = 0;
    s.jumpHeld = false;
    for (const p of s.particles) p.active = false;
    setDisplayScore(0);
    setDisplayEmbers(0);
    setFinalSnapshot(null);
    phaseRef.current = 'playing';
    document.body.dataset.state = 'playing';
    setPhase('playing');
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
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

  const triggerJumpPress = useCallback(() => {
    const s = simRef.current;
    s.jumpHeld = true;
    s.jumpBufferTimer = RUNNER_JUMP_BUFFER;
  }, []);

  const triggerJumpRelease = useCallback(() => {
    const s = simRef.current;
    s.jumpHeld = false;
    if (s.foxVy < -140) {
      s.foxVy *= 0.5;
    }
  }, []);

  useEffect(() => {
    document.body.dataset.state = phase;
    return () => {
      // reset handled by modal close
    };
  }, [phase]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        if (phaseRef.current === 'title' || phaseRef.current === 'gameover') {
          resetAndStart();
          return;
        }
        if (phaseRef.current === 'playing' && !e.repeat) {
          triggerJumpPress();
        }
      } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        e.preventDefault();
        if (phaseRef.current === 'playing') {
          simRef.current.ducking = true;
        }
      } else if (e.code === 'KeyP' || e.code === 'Escape') {
        if (phaseRef.current === 'playing' || phaseRef.current === 'paused') {
          e.preventDefault();
          togglePause();
        }
      } else if (e.code === 'KeyR' && phaseRef.current === 'playing') {
        resetAndStart();
      } else if (e.code === 'KeyM') {
        setMuted(toggleSoundMute());
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        triggerJumpRelease();
      } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        simRef.current.ducking = false;
      }
    };

    const onBlur = () => {
      simRef.current.ducking = false;
      simRef.current.jumpHeld = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [resetAndStart, togglePause, triggerJumpPress, triggerJumpRelease]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let lastTime = performance.now();

    const drawFox = (s: typeof simRef.current, time: number) => {
      const fx = s.foxX;
      const fy = s.foxY;
      ctx.save();
      ctx.translate(fx + 26, fy);
      ctx.scale(s.scaleX, s.scaleY);

      const bob = s.grounded ? Math.sin(s.stride * 0.24) * 3.5 : 0;
      const bodyH = s.ducking ? 20 : 30;
      const bodyY = -bodyH - 12 + bob;

      // Tail with fiery glow tip
      const tailWave = Math.sin(time * 0.016 + s.stride * 0.14) * 6;
      ctx.fillStyle = '#EA580C';
      ctx.beginPath();
      ctx.moveTo(-14, bodyY + 14);
      ctx.quadraticCurveTo(-40, bodyY + 2 + tailWave, -48, bodyY - 8 + tailWave);
      ctx.quadraticCurveTo(-36, bodyY + 24 + tailWave, -12, bodyY + 22);
      ctx.closePath();
      ctx.fill();

      // Tail cream tip
      ctx.fillStyle = '#FEF3C7';
      ctx.beginPath();
      ctx.moveTo(-38, bodyY - 2 + tailWave);
      ctx.lineTo(-49, bodyY - 8 + tailWave);
      ctx.lineTo(-40, bodyY + 10 + tailWave);
      ctx.closePath();
      ctx.fill();

      // Running legs
      const legSwing = s.grounded ? Math.sin(s.stride * 0.24) * 11 : -8;
      ctx.fillStyle = '#1E293B';
      ctx.fillRect(-12 + legSwing * 0.5, -15, 7, 15);
      ctx.fillRect(6 - legSwing * 0.5, -15, 7, 15);
      ctx.fillStyle = '#C2410C';
      ctx.fillRect(-16 - legSwing * 0.4, -14, 7, 14);
      ctx.fillRect(10 + legSwing * 0.4, -14, 7, 14);

      // Torso
      ctx.fillStyle = s.flashTimer > 0 ? '#FFFFFF' : '#F97316';
      ctx.beginPath();
      ctx.roundRect(-18, bodyY, 36, bodyH, 10);
      ctx.fill();

      // Chest cream highlight
      ctx.fillStyle = '#FFEDD5';
      ctx.beginPath();
      ctx.roundRect(6, bodyY + 6, 12, bodyH - 10, 6);
      ctx.fill();

      // Head
      const headX = s.ducking ? 18 : 13;
      const headY = s.ducking ? bodyY - 4 : bodyY - 14;
      ctx.fillStyle = s.flashTimer > 0 ? '#FFFFFF' : '#EA580C';
      ctx.beginPath();
      ctx.moveTo(headX - 8, headY + 16);
      ctx.lineTo(headX + 20, headY + 11); // snout
      ctx.lineTo(headX + 4, headY - 2);
      ctx.closePath();
      ctx.fill();

      // Ears
      ctx.beginPath();
      ctx.moveTo(headX - 4, headY + 3);
      ctx.lineTo(headX - 8, headY - 13);
      ctx.lineTo(headX + 3, headY);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(headX + 3, headY + 2);
      ctx.lineTo(headX + 6, headY - 12);
      ctx.lineTo(headX + 11, headY + 4);
      ctx.closePath();
      ctx.fill();

      // Eye + nose
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.arc(headX + 7, headY + 7, 2.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(headX + 19, headY + 10.5, 2.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    };

    const renderFrame = (time: number) => {
      const s = simRef.current;
      const shakeMag = s.trauma * s.trauma * 10;
      const shakeX = (Math.random() * 2 - 1) * shakeMag;
      const shakeY = (Math.random() * 2 - 1) * shakeMag;

      ctx.save();
      ctx.translate(shakeX, shakeY);

      // Dusk sky gradient
      const sky = ctx.createLinearGradient(0, 0, 0, RUNNER_GROUND_Y);
      sky.addColorStop(0, '#0F172A');
      sky.addColorStop(0.62, '#1E293B');
      sky.addColorStop(1, '#3B2738');
      ctx.fillStyle = sky;
      ctx.fillRect(-16, -16, RUNNER_WORLD_WIDTH + 32, RUNNER_WORLD_HEIGHT + 32);

      // Warm horizon glow
      const glow = ctx.createRadialGradient(690, RUNNER_GROUND_Y - 10, 20, 690, RUNNER_GROUND_Y - 10, 280);
      glow.addColorStop(0, 'rgba(249, 115, 22, 0.34)');
      glow.addColorStop(1, 'rgba(249, 115, 22, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, RUNNER_WORLD_WIDTH, RUNNER_WORLD_HEIGHT);

      // Distant stars
      ctx.fillStyle = 'rgba(248, 250, 252, 0.55)';
      for (let i = 0; i < 24; i++) {
        const sx = ((i * 97 - s.scrollOffset * 0.04) % RUNNER_WORLD_WIDTH + RUNNER_WORLD_WIDTH) % RUNNER_WORLD_WIDTH;
        const sy = 28 + (i * 53) % 150;
        ctx.fillRect(sx, sy, 2, 2);
      }

      // Moon
      ctx.fillStyle = '#FDE68A';
      ctx.beginPath();
      ctx.arc(140, 74, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#141D30';
      ctx.beginPath();
      ctx.arc(148, 69, 20, 0, Math.PI * 2);
      ctx.fill();

      // Parallax far mountain ridge
      ctx.fillStyle = '#1E293B';
      ctx.beginPath();
      ctx.moveTo(0, RUNNER_GROUND_Y);
      const ridgeStep = 140;
      const farShift = (s.scrollOffset * 0.16) % ridgeStep;
      for (let x = -ridgeStep; x <= RUNNER_WORLD_WIDTH + ridgeStep; x += ridgeStep) {
        const h = 85 + Math.sin((x + s.scrollOffset * 0.16) * 0.015) * 32;
        ctx.lineTo(x - farShift + ridgeStep * 0.5, RUNNER_GROUND_Y - h);
        ctx.lineTo(x - farShift + ridgeStep, RUNNER_GROUND_Y - 30);
      }
      ctx.lineTo(RUNNER_WORLD_WIDTH, RUNNER_GROUND_Y);
      ctx.closePath();
      ctx.fill();

      // Near basalt silhouettes
      ctx.fillStyle = '#0F172A';
      const nearStep = 180;
      const nearShift = (s.scrollOffset * 0.34) % nearStep;
      for (let x = -nearStep; x <= RUNNER_WORLD_WIDTH + nearStep; x += nearStep) {
        const px = x - nearShift;
        const ph = 42 + ((Math.floor((x + s.scrollOffset * 0.34) / nearStep) * 37) % 45 + 45) % 45;
        ctx.fillRect(px, RUNNER_GROUND_Y - ph, 46, ph);
      }

      // Ground plane
      ctx.fillStyle = '#0B1120';
      ctx.fillRect(-16, RUNNER_GROUND_Y, RUNNER_WORLD_WIDTH + 32, RUNNER_WORLD_HEIGHT - RUNNER_GROUND_Y + 20);
      ctx.fillStyle = '#EA580C';
      ctx.fillRect(-16, RUNNER_GROUND_Y, RUNNER_WORLD_WIDTH + 32, 3);

      // Ground stride markers
      ctx.fillStyle = 'rgba(148, 163, 184, 0.18)';
      const dashStep = 64;
      const dashShift = s.scrollOffset % dashStep;
      for (let x = -dashStep; x <= RUNNER_WORLD_WIDTH + dashStep; x += dashStep) {
        ctx.fillRect(x - dashShift, RUNNER_GROUND_Y + 18, 28, 3);
        ctx.fillRect(x - dashShift + 18, RUNNER_GROUND_Y + 34, 14, 2);
      }

      // Pickups (floating golden embers)
      for (const pickup of s.pickups) {
        if (pickup.collected) continue;
        const by = pickup.y + Math.sin(time * 0.008 + pickup.bobPhase) * 6;
        ctx.fillStyle = 'rgba(251, 191, 36, 0.25)';
        ctx.beginPath();
        ctx.arc(pickup.x, by, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FBBF24';
        ctx.beginPath();
        ctx.moveTo(pickup.x, by - 9);
        ctx.lineTo(pickup.x + 8, by);
        ctx.lineTo(pickup.x, by + 9);
        ctx.lineTo(pickup.x - 8, by);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#FEF9C3';
        ctx.beginPath();
        ctx.arc(pickup.x, by, 3, 0, Math.PI * 2);
        ctx.fill();
      }

      // Obstacles
      for (const obs of s.obstacles) {
        if (obs.kind === 'ember-bird') {
          const wing = Math.sin(obs.wingPhase) * 10;
          ctx.fillStyle = '#334155';
          ctx.beginPath();
          ctx.ellipse(obs.x + obs.w / 2, obs.y + obs.h / 2, obs.w / 2, obs.h / 2.2, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#F97316';
          ctx.beginPath();
          ctx.moveTo(obs.x + 10, obs.y + obs.h / 2);
          ctx.lineTo(obs.x + 28, obs.y - 8 + wing);
          ctx.lineTo(obs.x + 34, obs.y + obs.h / 2);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#FBBF24';
          ctx.beginPath();
          ctx.arc(obs.x + 8, obs.y + obs.h / 2 - 2, 2.5, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Basalt pillar
          ctx.fillStyle = '#1E293B';
          ctx.beginPath();
          ctx.roundRect(obs.x, obs.y, obs.w, obs.h, [6, 6, 0, 0]);
          ctx.fill();
          ctx.fillStyle = '#475569';
          ctx.fillRect(obs.x + 3, obs.y + 3, 6, obs.h - 3);
          ctx.fillStyle = '#EA580C';
          ctx.fillRect(obs.x, obs.y, obs.w, 4);
        }
      }

      // Fox player
      drawFox(s, time);

      // Pooled particles
      for (const p of s.particles) {
        if (!p.active) continue;
        const alpha = 1 - p.life / p.maxLife;
        ctx.globalAlpha = Math.max(0, alpha);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (0.5 + 0.5 * alpha), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      ctx.restore();
    };

    const tick = (now: number) => {
      const rawDt = (now - lastTime) / 1000;
      lastTime = now;
      const dt = Math.min(rawDt, 0.05);
      const s = simRef.current;

      // Ambient idle animation on title screen
      if (phaseRef.current === 'title') {
        s.scrollOffset += 95 * dt;
        s.stride += 95 * dt;
        s.foxX = 590;
      } else {
        s.foxX = 112;
      }

      if (phaseRef.current === 'playing') {
        s.flashTimer = Math.max(0, s.flashTimer - dt);
        s.trauma = Math.max(0, s.trauma - dt * 2.4);

        if (s.hitstop > 0) {
          s.hitstop = Math.max(0, s.hitstop - dt);
        } else {
          s.elapsed += dt;
          const speed = getRunnerSpeed(s.elapsed);
          s.scrollOffset += speed * dt;
          s.distance += speed * dt * 0.085;
          if (s.grounded) s.stride += speed * dt;

          // Coyote & jump buffer
          if (s.grounded) {
            s.coyoteTimer = RUNNER_COYOTE_TIME;
          } else {
            s.coyoteTimer = Math.max(0, s.coyoteTimer - dt);
          }
          s.jumpBufferTimer = Math.max(0, s.jumpBufferTimer - dt);

          if (s.jumpBufferTimer > 0 && s.coyoteTimer > 0) {
            s.foxVy = RUNNER_JUMP_VELOCITY;
            s.grounded = false;
            s.coyoteTimer = 0;
            s.jumpBufferTimer = 0;
            s.scaleX = 0.85;
            s.scaleY = 1.18;
            emitParticles(s.foxX + 18, s.foxY, 6, '#FB923C', 110);
            sfx.jump();
          }

          // Vertical physics
          const gravBoost = s.ducking && !s.grounded ? 1.85 : 1;
          s.foxVy += RUNNER_GRAVITY * gravBoost * dt;
          s.foxY += s.foxVy * dt;

          if (s.foxY >= RUNNER_GROUND_Y) {
            if (!s.grounded) {
              s.scaleX = 1.22;
              s.scaleY = 0.78;
              emitParticles(s.foxX + 20, RUNNER_GROUND_Y, 5, '#94A3B8', 80);
            }
            s.foxY = RUNNER_GROUND_Y;
            s.foxVy = 0;
            s.grounded = true;
          }

          // Squash/stretch damping
          s.scaleX += (1 - s.scaleX) * Math.min(1, dt * 14);
          s.scaleY += (1 - s.scaleY) * Math.min(1, dt * 14);

          // Spawn obstacles
          s.spawnTimer -= dt;
          if (s.spawnTimer <= 0) {
            const [minI, maxI] = getSpawnIntervalRange(s.elapsed);
            s.spawnTimer = minI + Math.random() * (maxI - minI);
            const roll = Math.random();
            if (s.elapsed > 7 && roll < 0.28) {
              s.obstacles.push({
                x: RUNNER_WORLD_WIDTH + 30,
                y: RUNNER_GROUND_Y - 58,
                w: 44,
                h: 24,
                kind: 'ember-bird',
                wingPhase: Math.random() * Math.PI * 2,
              });
            } else if (s.elapsed > 4 && roll < 0.62) {
              const h = 44 + Math.random() * 22;
              s.obstacles.push({
                x: RUNNER_WORLD_WIDTH + 30,
                y: RUNNER_GROUND_Y - h,
                w: 46,
                h,
                kind: 'double',
                wingPhase: 0,
              });
            } else {
              const h = 42 + Math.random() * 32;
              s.obstacles.push({
                x: RUNNER_WORLD_WIDTH + 30,
                y: RUNNER_GROUND_Y - h,
                w: 28,
                h,
                kind: 'pillar',
                wingPhase: 0,
              });
            }
          }

          // Spawn ember pickups
          s.emberTimer -= dt;
          if (s.emberTimer <= 0) {
            s.emberTimer = 2.0 + Math.random() * 1.8;
            s.pickups.push({
              x: RUNNER_WORLD_WIDTH + 40,
              y: RUNNER_GROUND_Y - (Math.random() < 0.5 ? 44 : 108),
              collected: false,
              bobPhase: Math.random() * Math.PI * 2,
            });
          }

          // Update obstacles & check collisions
          const foxBox = getFoxHitbox(s.foxX, s.foxY, s.ducking);
          for (const obs of s.obstacles) {
            obs.x -= speed * dt;
            obs.wingPhase += dt * 11;
            if (boxesOverlap(foxBox, { x: obs.x, y: obs.y, w: obs.w, h: obs.h }, 3)) {
              s.hitstop = 0.055;
              s.trauma = 0.85;
              s.flashTimer = 0.14;
              emitParticles(s.foxX + 26, s.foxY - 22, 22, '#F97316', 230);
              sfx.hit();
              const finalScore = computeRunnerScore(s.distance, s.embers);
              const detail = `${s.embers} ember${s.embers === 1 ? '' : 's'} · ${Math.round(s.distance)}m`;
              phaseRef.current = 'gameover';
              document.body.dataset.state = 'gameover';
              setPhase('gameover');
              setFinalSnapshot({ score: finalScore, embers: s.embers, distance: Math.round(s.distance) });
              onScoreRef.current(finalScore, detail);
              break;
            }
          }
          s.obstacles = s.obstacles.filter((o) => o.x + o.w > -40);

          // Update pickups
          for (const p of s.pickups) {
            p.x -= speed * dt;
            if (!p.collected && boxesOverlap(foxBox, { x: p.x - 12, y: p.y - 12, w: 24, h: 24 }, 0)) {
              p.collected = true;
              s.embers += 1;
              emitParticles(p.x, p.y, 10, '#FBBF24', 140);
              sfx.pickup();
            }
          }
          s.pickups = s.pickups.filter((p) => !p.collected && p.x > -30);

          // Update discrete score readouts without 60Hz spam
          const currentScore = computeRunnerScore(s.distance, s.embers);
          if (currentScore - s.lastReportedScore >= 3 || s.embers !== s.lastReportedEmbers) {
            s.lastReportedScore = currentScore;
            s.lastReportedEmbers = s.embers;
            setDisplayScore(currentScore);
            setDisplayEmbers(s.embers);
          }
        }
      }

      // Tick particles in real dt
      for (const p of s.particles) {
        if (!p.active) continue;
        p.life += dt;
        if (p.life >= p.maxLife) {
          p.active = false;
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 320 * dt;
      }

      renderFrame(now);
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [emitParticles]);

  const handleCanvasPointerDown = () => {
    if (phase === 'playing') {
      triggerJumpPress();
    }
  };

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center bg-[#0F172A] select-none overflow-hidden">
      <div className="relative w-full max-w-[860px] aspect-[860/400] bg-[#0F172A] rounded-lg overflow-hidden shadow-2xl border border-slate-700/60">
        <canvas
          ref={canvasRef}
          width={RUNNER_WORLD_WIDTH}
          height={RUNNER_WORLD_HEIGHT}
          data-testid="ember-runner-canvas"
          onPointerDown={handleCanvasPointerDown}
          onPointerUp={triggerJumpRelease}
          className="w-full h-full block cursor-pointer touch-none"
        />

        {/* Compact Perimeter HUD */}
        {phase !== 'title' && (
          <div className="pointer-events-none absolute top-4 left-5 right-5 flex items-start justify-between">
            <div className="flex items-baseline gap-6">
              <div>
                <div className="text-[11px] font-medium tracking-wider text-slate-300/80 uppercase">Score</div>
                <div className="font-mono-num text-3xl font-bold text-white game-stroke-text leading-none">
                  {displayScore}
                </div>
              </div>
              <div>
                <div className="text-[11px] font-medium tracking-wider text-amber-300/85 uppercase">Embers</div>
                <div className="font-mono-num text-2xl font-bold text-amber-300 game-stroke-text leading-none">
                  {displayEmbers}
                </div>
              </div>
              {bestScore !== null && (
                <div>
                  <div className="text-[11px] font-medium tracking-wider text-slate-400 uppercase">Best</div>
                  <div className="font-mono-num text-xl font-semibold text-slate-200 game-stroke-text leading-none">
                    {bestScore}
                  </div>
                </div>
              )}
            </div>

            <div className="pointer-events-auto flex items-center gap-2">
              <button
                type="button"
                tabIndex={-1}
                aria-label={muted ? 'Unmute audio' : 'Mute audio'}
                onClick={(e) => {
                  e.currentTarget.blur();
                  setMuted(toggleSoundMute());
                }}
                className="w-9 h-9 rounded-md bg-slate-900/85 border border-slate-700 text-slate-100 hover:bg-slate-800 flex items-center justify-center transition-colors"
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
                className="w-9 h-9 rounded-md bg-slate-900/85 border border-slate-700 text-slate-100 hover:bg-slate-800 flex items-center justify-center transition-colors"
              >
                {phase === 'paused' ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
              </button>
            </div>
          </div>
        )}

        {/* Title Overlay */}
        {phase === 'title' && (
          <div className="absolute inset-0 flex flex-col items-start justify-center px-10 bg-gradient-to-r from-[#0F172A]/90 via-[#0F172A]/60 to-transparent">
            <h3 className="font-display text-4xl sm:text-5xl font-bold text-white tracking-tight">
              Ember Runner
            </h3>
            <p className="mt-2 max-w-sm text-sm text-slate-200/90 leading-relaxed">
              Leap over basalt pillars, duck under ember birds, and collect floating sparks as the canyon accelerates.
            </p>
            <button
              type="button"
              data-start="true"
              onClick={resetAndStart}
              className="mt-6 inline-flex items-center gap-2 px-6 py-3 bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold rounded-md transition-colors whitespace-nowrap"
            >
              <Play className="w-4 h-4 fill-current" />
              Start Run
            </button>
            <p className="mt-5 text-xs text-slate-300/80">
              Space / Up Jump · Down Duck · Esc Pause
            </p>
          </div>
        )}

        {/* Pause Modal */}
        {phase === 'paused' && (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-950/70">
            <div className="bg-[#182235] border border-slate-600/70 rounded-lg px-8 py-6 text-center max-w-xs w-full shadow-2xl">
              <h3 className="font-display text-2xl font-bold text-white">Paused</h3>
              <p className="mt-1 text-sm text-slate-300">Current score: {displayScore} pts</p>
              <div className="mt-5 flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={togglePause}
                  className="w-full py-2.5 px-4 bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold rounded-md transition-colors"
                >
                  Resume Run
                </button>
                <button
                  type="button"
                  onClick={resetAndStart}
                  className="w-full py-2.5 px-4 bg-slate-800 hover:bg-slate-700 text-slate-100 text-sm font-medium rounded-md transition-colors"
                >
                  Restart
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Game Over Modal */}
        {phase === 'gameover' && finalSnapshot && (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-950/75">
            <div className="bg-[#182235] border border-slate-600/70 rounded-lg px-8 py-6 text-center max-w-sm w-full shadow-2xl">
              <h3 className="font-display text-2xl font-bold text-white">Run Complete</h3>
              <p className="mt-1 text-xs text-amber-300 font-medium">
                Saved to Score History
              </p>
              <div className="mt-5 grid grid-cols-3 gap-3 text-center">
                <div className="bg-slate-900/70 rounded-md py-3 px-2">
                  <div className="text-[11px] text-slate-400">Score</div>
                  <div className="font-mono-num text-xl font-bold text-white mt-0.5">
                    {finalSnapshot.score}
                  </div>
                </div>
                <div className="bg-slate-900/70 rounded-md py-3 px-2">
                  <div className="text-[11px] text-slate-400">Embers</div>
                  <div className="font-mono-num text-xl font-bold text-amber-300 mt-0.5">
                    {finalSnapshot.embers}
                  </div>
                </div>
                <div className="bg-slate-900/70 rounded-md py-3 px-2">
                  <div className="text-[11px] text-slate-400">Distance</div>
                  <div className="font-mono-num text-xl font-bold text-slate-100 mt-0.5">
                    {finalSnapshot.distance}m
                  </div>
                </div>
              </div>
              <button
                type="button"
                data-start="true"
                onClick={resetAndStart}
                className="mt-6 w-full inline-flex items-center justify-center gap-2 py-2.5 px-5 bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold rounded-md transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                Play Again
              </button>
            </div>
          </div>
        )}
      </div>

      {/* On-screen touch controls for mobile convenience */}
      {phase === 'playing' && (
        <div className="mt-4 flex items-center gap-3 md:hidden">
          <button
            type="button"
            onPointerDown={triggerJumpPress}
            onPointerUp={triggerJumpRelease}
            className="px-8 py-3 bg-[#EA580C] text-white font-semibold rounded-md text-sm active:scale-95 transition-transform"
          >
            Jump
          </button>
          <button
            type="button"
            onPointerDown={() => {
              simRef.current.ducking = true;
            }}
            onPointerUp={() => {
              simRef.current.ducking = false;
            }}
            onPointerLeave={() => {
              simRef.current.ducking = false;
            }}
            className="px-8 py-3 bg-slate-800 text-white font-semibold rounded-md text-sm active:scale-95 transition-transform"
          >
            Duck
          </button>
        </div>
      )}
    </div>
  );
}
