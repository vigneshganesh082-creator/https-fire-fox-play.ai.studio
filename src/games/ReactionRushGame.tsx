import { useCallback, useEffect, useRef, useState } from 'react';
import { Play, RotateCcw } from 'lucide-react';
import {
  REACTION_TOTAL_ROUNDS,
  computeReactionStats,
  getRandomWaitDelayMs,
} from './logic/reactionRush';
import { sfx } from '../utils/sound';

interface MiniGameProps {
  bestScore: number | null;
  autoStart?: boolean;
  onScoreRecorded: (score: number, detail: string) => void;
}

type RushStage = 'title' | 'waiting' | 'ready' | 'early' | 'between' | 'done';

export default function ReactionRushGame({
  bestScore,
  autoStart = false,
  onScoreRecorded,
}: MiniGameProps) {
  const [stage, setStage] = useState<RushStage>(autoStart ? 'waiting' : 'title');
  const [times, setTimes] = useState<number[]>([]);
  const [lastMs, setLastMs] = useState<number | null>(null);

  const timerRef = useRef<number | null>(null);
  const goTimeRef = useRef<number>(0);

  const clearWaitTimer = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const scheduleNext = useCallback(() => {
    clearWaitTimer();
    setStage('waiting');
    const delay = getRandomWaitDelayMs();
    timerRef.current = window.setTimeout(() => {
      goTimeRef.current = performance.now();
      sfx.ping();
      setStage('ready');
    }, delay);
  }, []);

  const startSprint = useCallback(() => {
    setTimes([]);
    setLastMs(null);
    document.body.dataset.state = 'playing';
    scheduleNext();
  }, [scheduleNext]);

  useEffect(() => {
    if (stage === 'title') document.body.dataset.state = 'title';
    else if (stage === 'done') document.body.dataset.state = 'gameover';
    else document.body.dataset.state = 'playing';
  }, [stage]);

  useEffect(() => {
    if (autoStart) {
      scheduleNext();
    }
    return () => clearWaitTimer();
  }, [autoStart, scheduleNext]);

  const handleTrigger = useCallback(() => {
    if (stage === 'waiting') {
      clearWaitTimer();
      sfx.wrong();
      setStage('early');
      return;
    }
    if (stage === 'early' || stage === 'between') {
      scheduleNext();
      return;
    }
    if (stage === 'ready') {
      const elapsed = Math.max(80, Math.round(performance.now() - goTimeRef.current));
      setLastMs(elapsed);
      sfx.correct();
      const nextTimes = [...times, elapsed];
      setTimes(nextTimes);

      if (nextTimes.length >= REACTION_TOTAL_ROUNDS) {
        const stats = computeReactionStats(nextTimes);
        sfx.victory();
        setStage('done');
        onScoreRecorded(stats.avgMs, `${REACTION_TOTAL_ROUNDS}/${REACTION_TOTAL_ROUNDS} clean · Best ${stats.bestMs} ms`);
      } else {
        setStage('between');
      }
    }
  }, [onScoreRecorded, scheduleNext, stage, times]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        if (stage === 'title' || stage === 'done') {
          startSprint();
        } else {
          handleTrigger();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleTrigger, stage, startSprint]);

  const stats = computeReactionStats(times);

  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-[#14171F] px-4 py-4 select-none">
      <div className="w-full max-w-[540px]">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-baseline gap-6">
            <div>
              <div className="text-[11px] uppercase tracking-wider text-slate-400">Round</div>
              <div className="font-mono-num text-2xl font-bold text-white leading-none">
                {Math.min(times.length + (stage === 'done' ? 0 : 1), REACTION_TOTAL_ROUNDS)} / {REACTION_TOTAL_ROUNDS}
              </div>
            </div>
            {bestScore !== null && (
              <div>
                <div className="text-[11px] uppercase tracking-wider text-slate-400">Best Avg</div>
                <div className="font-mono-num text-xl font-semibold text-amber-300 leading-none">
                  {bestScore} ms
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            {Array.from({ length: REACTION_TOTAL_ROUNDS }).map((_, i) => (
              <span
                key={i}
                className={`w-6 h-2 rounded-sm ${
                  i < times.length ? 'bg-[#EA580C]' : 'bg-slate-700'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Main Interactive Target Surface */}
        {stage === 'title' ? (
          <div className="h-[340px] rounded-xl bg-[#1B202C] border border-slate-700/70 flex flex-col items-center justify-center text-center px-8">
            <h3 className="font-display text-4xl font-bold text-white">Reaction Rush</h3>
            <p className="mt-2 max-w-sm text-sm text-slate-300 leading-relaxed">
              Hold steady while the ring stays slate. The instant it turns bright amber, press Space or click anywhere inside.
            </p>
            <button
              type="button"
              data-start="true"
              onClick={startSprint}
              className="mt-6 inline-flex items-center gap-2 px-6 py-3 bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold rounded-md transition-colors"
            >
              <Play className="w-4 h-4 fill-current" />
              Start 5-Round Sprint
            </button>
          </div>
        ) : stage === 'done' ? (
          <div className="h-[340px] rounded-xl bg-[#1B202C] border border-slate-700/70 flex flex-col items-center justify-center text-center px-8">
            <div className="text-xs font-medium text-amber-300">Saved to Score History</div>
            <div className="mt-1 font-mono-num text-6xl font-bold text-white">{stats.avgMs} ms</div>
            <div className="mt-1 text-sm text-slate-300">
              Rating: {stats.rating} · Best {stats.bestMs} ms · Slowest {stats.worstMs} ms
            </div>
            <div className="mt-5 flex flex-wrap justify-center gap-3 text-xs font-mono-num text-slate-200">
              {times.map((t, i) => (
                <span key={i} className="px-2.5 py-1 bg-slate-800 rounded">
                  R{i + 1}: {t} ms
                </span>
              ))}
            </div>
            <button
              type="button"
              data-start="true"
              onClick={startSprint}
              className="mt-6 inline-flex items-center gap-2 px-6 py-2.5 bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold rounded-md"
            >
              <RotateCcw className="w-4 h-4" />
              Try Again
            </button>
          </div>
        ) : (
          <button
            type="button"
            data-testid="reaction-pad"
            onPointerDown={handleTrigger}
            className={`w-full h-[340px] rounded-xl border flex flex-col items-center justify-center text-center px-8 transition-colors cursor-pointer ${
              stage === 'ready'
                ? 'bg-[#EA580C] border-amber-300 text-white'
                : stage === 'early'
                ? 'bg-rose-900 border-rose-500 text-white'
                : stage === 'between'
                ? 'bg-[#1E293B] border-slate-600 text-white'
                : 'bg-[#1B202C] border-slate-700 text-slate-100'
            }`}
          >
            {stage === 'waiting' && (
              <>
                <span className="font-display text-3xl font-bold">Wait for amber...</span>
                <span className="mt-2 text-sm text-slate-400">Keep your hand ready</span>
              </>
            )}
            {stage === 'ready' && (
              <>
                <span className="font-display text-5xl font-bold tracking-tight">Strike Now!</span>
                <span className="mt-2 text-sm text-orange-100">Click or press Space</span>
              </>
            )}
            {stage === 'early' && (
              <>
                <span className="font-display text-3xl font-bold">Too soon</span>
                <span className="mt-2 text-sm text-rose-100">Click or press Space to retry this round</span>
              </>
            )}
            {stage === 'between' && lastMs !== null && (
              <>
                <span className="font-mono-num text-5xl font-bold">{lastMs} ms</span>
                <span className="mt-3 text-sm text-slate-300">Click or press Space for next round</span>
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
}
