import { useCallback, useEffect, useRef, useState } from 'react';
import { Check, Play, RotateCcw, X } from 'lucide-react';
import {
  evaluateFlipAnswer,
  generateFlipPrompt,
  getFlipRoundDurationMs,
  type FlipPrompt,
} from './logic/colorFlip';
import { sfx } from '../utils/sound';
import type { GameRuntimePhase } from '../types/arcade';

interface MiniGameProps {
  bestScore: number | null;
  autoStart?: boolean;
  onScoreRecorded: (score: number, detail: string) => void;
}

export default function ColorFlipGame({
  bestScore,
  autoStart = false,
  onScoreRecorded,
}: MiniGameProps) {
  const [phase, setPhase] = useState<GameRuntimePhase>(autoStart ? 'playing' : 'title');
  const [prompt, setPrompt] = useState<FlipPrompt>(() => generateFlipPrompt());
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [timeRatio, setTimeRatio] = useState(1);
  const [reason, setReason] = useState<'wrong' | 'timeout' | null>(null);

  const rafRef = useRef<number | null>(null);
  const roundStartRef = useRef<number>(0);
  const roundDurRef = useRef<number>(3200);
  const onScoreRef = useRef(onScoreRecorded);
  onScoreRef.current = onScoreRecorded;
  const stateRef = useRef({ score: 0, bestStreak: 0 });
  stateRef.current = { score, bestStreak };

  useEffect(() => {
    document.body.dataset.state = phase;
  }, [phase]);

  const finishGame = useCallback((why: 'wrong' | 'timeout') => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    sfx.wrong();
    setReason(why);
    setPhase('gameover');
    document.body.dataset.state = 'gameover';
    onScoreRef.current(
      stateRef.current.score,
      `Streak of ${stateRef.current.bestStreak}`
    );
  }, []);

  const beginRound = useCallback((nextScore: number) => {
    roundDurRef.current = getFlipRoundDurationMs(nextScore);
    roundStartRef.current = performance.now();
    setPrompt(generateFlipPrompt());
    setTimeRatio(1);
  }, []);

  const startGame = useCallback(() => {
    setScore(0);
    setStreak(0);
    setBestStreak(0);
    setReason(null);
    setPhase('playing');
    document.body.dataset.state = 'playing';
    beginRound(0);
  }, [beginRound]);

  const answer = useCallback(
    (userSaidMatch: boolean) => {
      if (phase !== 'playing') return;
      if (evaluateFlipAnswer(prompt, userSaidMatch)) {
        const nextScore = score + 1;
        const nextStreak = streak + 1;
        setScore(nextScore);
        setStreak(nextStreak);
        setBestStreak((prev) => Math.max(prev, nextStreak));
        sfx.correct();
        beginRound(nextScore);
      } else {
        finishGame('wrong');
      }
    },
    [beginRound, finishGame, phase, prompt, score, streak]
  );

  useEffect(() => {
    if (phase !== 'playing') return;
    roundStartRef.current = performance.now();
    const tick = (now: number) => {
      const elapsed = now - roundStartRef.current;
      const ratio = Math.max(0, 1 - elapsed / roundDurRef.current);
      setTimeRatio(ratio);
      if (ratio <= 0) {
        finishGame('timeout');
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [finishGame, phase]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((phase === 'title' || phase === 'gameover') && (e.code === 'Space' || e.code === 'Enter')) {
        e.preventDefault();
        startGame();
        return;
      }
      if (phase !== 'playing') return;
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        e.preventDefault();
        answer(false);
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        e.preventDefault();
        answer(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [answer, phase, startGame]);

  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-[#151923] px-4 py-4 select-none">
      <div className="w-full max-w-[460px]">
        <div className="flex items-baseline justify-between mb-4">
          <div className="flex items-baseline gap-6">
            <div>
              <div className="text-[11px] uppercase tracking-wider text-slate-400">Score</div>
              <div className="font-mono-num text-3xl font-bold text-white leading-none">{score}</div>
            </div>
            <div>
              <div className="text-[11px] uppercase tracking-wider text-slate-400">Streak</div>
              <div className="font-mono-num text-xl font-semibold text-amber-300 leading-none">{streak}</div>
            </div>
          </div>
          {bestScore !== null && (
            <div className="text-right">
              <div className="text-[11px] uppercase tracking-wider text-slate-400">Best</div>
              <div className="font-mono-num text-xl font-semibold text-slate-200 leading-none">{bestScore}</div>
            </div>
          )}
        </div>

        <div className="rounded-xl bg-[#1D2330] border border-slate-700/70 p-8 text-center min-h-[300px] flex flex-col justify-between">
          {phase === 'title' ? (
            <div className="my-auto">
              <h3 className="font-display text-4xl font-bold text-white">Color Flip</h3>
              <p className="mt-2 text-sm text-slate-300 leading-relaxed max-w-xs mx-auto">
                Decide fast: does the written word match the ink color? Speed ramps up every four correct answers.
              </p>
              <button
                type="button"
                data-start="true"
                onClick={startGame}
                className="mt-6 inline-flex items-center gap-2 px-6 py-3 bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold rounded-md transition-colors"
              >
                <Play className="w-4 h-4 fill-current" />
                Start Sprint
              </button>
              <p className="mt-4 text-xs text-slate-400">Left / A = No · Right / D = Yes</p>
            </div>
          ) : phase === 'gameover' ? (
            <div className="my-auto">
              <div className="text-xs font-medium text-amber-300">
                {reason === 'timeout' ? 'Time expired' : 'Wrong match'} · Saved to Score History
              </div>
              <div className="mt-2 font-mono-num text-6xl font-bold text-white">{score}</div>
              <div className="mt-1 text-sm text-slate-300">Best streak: {bestStreak}</div>
              <button
                type="button"
                data-start="true"
                onClick={startGame}
                className="mt-6 inline-flex items-center gap-2 px-6 py-2.5 bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold rounded-md"
              >
                <RotateCcw className="w-4 h-4" />
                Play Again
              </button>
            </div>
          ) : (
            <>
              <div>
                <div className="text-xs text-slate-400 mb-3">
                  Does the word match its ink color?
                </div>
                <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-colors ${
                      timeRatio < 0.3 ? 'bg-rose-500' : 'bg-[#EA580C]'
                    }`}
                    style={{
                      transform: `scaleX(${timeRatio})`,
                      transformOrigin: 'left center',
                    }}
                  />
                </div>
              </div>

              <div
                className="my-10 font-display text-6xl font-extrabold tracking-tight"
                style={{ color: prompt.inkHex }}
              >
                {prompt.word}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => answer(false)}
                  className="py-3.5 px-4 rounded-md bg-slate-800 hover:bg-slate-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <X className="w-4 h-4 text-rose-400" />
                  Mismatch (A)
                </button>
                <button
                  type="button"
                  onClick={() => answer(true)}
                  className="py-3.5 px-4 rounded-md bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <Check className="w-4 h-4" />
                  Match (D)
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
