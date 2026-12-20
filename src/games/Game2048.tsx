import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, RotateCcw, Undo2, Volume2, VolumeX, Play } from 'lucide-react';
import {
  canMove2048,
  cloneBoard,
  createInitialBoard2048,
  getMaxTile,
  moveBoard2048,
  spawnRandomTile,
  type Board2048,
  type Direction2048,
} from './logic/game2048';
import { sfx, isSoundMuted, toggleSoundMute } from '../utils/sound';
import type { GameRuntimePhase } from '../types/arcade';

interface MiniGameProps {
  bestScore: number | null;
  autoStart?: boolean;
  onScoreRecorded: (score: number, detail: string) => void;
}

const TILE_COLORS: Record<number, string> = {
  0: 'bg-slate-800/70 text-transparent',
  2: 'bg-[#F8FAFC] text-[#111318]',
  4: 'bg-[#FFEDD5] text-[#111318]',
  8: 'bg-[#FDBA74] text-[#111318]',
  16: 'bg-[#FB923C] text-white',
  32: 'bg-[#EA580C] text-white',
  64: 'bg-[#C2410C] text-white',
  128: 'bg-[#FBBF24] text-[#111318]',
  256: 'bg-[#F59E0B] text-white',
  512: 'bg-[#D97706] text-white',
  1024: 'bg-[#2563EB] text-white',
  2048: 'bg-[#059669] text-white',
};

export default function Game2048({
  bestScore,
  autoStart = false,
  onScoreRecorded,
}: MiniGameProps) {
  const [phase, setPhase] = useState<GameRuntimePhase>(autoStart ? 'playing' : 'title');
  const [board, setBoard] = useState<Board2048>(() => createInitialBoard2048());
  const [score, setScore] = useState(0);
  const [undoState, setUndoState] = useState<{ board: Board2048; score: number } | null>(null);
  const [muted, setMuted] = useState(() => isSoundMuted());
  const [savedRun, setSavedRun] = useState(false);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    document.body.dataset.state = phase;
  }, [phase]);

  const startNewGame = useCallback(() => {
    setBoard(createInitialBoard2048());
    setScore(0);
    setUndoState(null);
    setSavedRun(false);
    setPhase('playing');
    document.body.dataset.state = 'playing';
  }, []);

  const saveCurrentScore = useCallback(
    (finalScore: number, currentBoard: Board2048) => {
      if (finalScore <= 0 || savedRun) return;
      const maxTile = getMaxTile(currentBoard);
      setSavedRun(true);
      onScoreRecorded(finalScore, `Max tile ${maxTile}`);
    },
    [onScoreRecorded, savedRun]
  );

  const handleMove = useCallback(
    (dir: Direction2048) => {
      if (phase !== 'playing') return;
      const res = moveBoard2048(board, dir);
      if (!res.moved) return;

      setUndoState({ board: cloneBoard(board), score });
      const withNew = spawnRandomTile(res.board);
      const nextScore = score + res.gained;
      setBoard(withNew);
      setScore(nextScore);

      if (res.mergedCount > 0) {
        sfx.merge(Math.log2(Math.max(4, res.gained)));
      }

      if (!canMove2048(withNew)) {
        sfx.hit();
        setPhase('gameover');
        document.body.dataset.state = 'gameover';
        saveCurrentScore(nextScore, withNew);
      }
    },
    [board, phase, saveCurrentScore, score]
  );

  const handleUndo = useCallback(() => {
    if (!undoState || phase !== 'playing') return;
    setBoard(undoState.board);
    setScore(undoState.score);
    setUndoState(null);
  }, [phase, undoState]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (phase === 'title' && (e.code === 'Enter' || e.code === 'Space')) {
        e.preventDefault();
        startNewGame();
        return;
      }
      if (phase !== 'playing') return;
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        e.preventDefault();
        handleMove('left');
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        e.preventDefault();
        handleMove('right');
      } else if (e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        handleMove('up');
      } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        e.preventDefault();
        handleMove('down');
      } else if (e.code === 'KeyZ') {
        e.preventDefault();
        handleUndo();
      } else if (e.code === 'KeyM') {
        setMuted(toggleSoundMute());
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleMove, handleUndo, phase, startNewGame]);

  const maxTile = getMaxTile(board);

  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-[#141923] px-4 py-4 select-none">
      <div className="w-full max-w-[400px]">
        {/* Header / HUD */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-baseline gap-5">
            <div>
              <div className="text-[11px] font-medium uppercase tracking-wider text-slate-400">Score</div>
              <div className="font-mono-num text-3xl font-bold text-white leading-none">{score}</div>
            </div>
            <div>
              <div className="text-[11px] font-medium uppercase tracking-wider text-slate-400">Best</div>
              <div className="font-mono-num text-xl font-semibold text-amber-300 leading-none">
                {Math.max(bestScore ?? 0, score)}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-medium uppercase tracking-wider text-slate-400">Peak</div>
              <div className="font-mono-num text-xl font-semibold text-slate-200 leading-none">{maxTile}</div>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              tabIndex={-1}
              aria-label="Undo last move"
              disabled={!undoState || phase !== 'playing'}
              onClick={handleUndo}
              className="w-9 h-9 rounded-md bg-slate-800 border border-slate-700 text-slate-100 hover:bg-slate-700 disabled:opacity-35 flex items-center justify-center transition-colors"
            >
              <Undo2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              tabIndex={-1}
              aria-label={muted ? 'Unmute audio' : 'Mute audio'}
              onClick={() => setMuted(toggleSoundMute())}
              className="w-9 h-9 rounded-md bg-slate-800 border border-slate-700 text-slate-100 hover:bg-slate-700 flex items-center justify-center transition-colors"
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <button
              type="button"
              tabIndex={-1}
              aria-label="Reset 2048 board"
              onClick={() => {
                if (score > 0 && !savedRun) saveCurrentScore(score, board);
                startNewGame();
              }}
              className="w-9 h-9 rounded-md bg-slate-800 border border-slate-700 text-slate-100 hover:bg-slate-700 flex items-center justify-center transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 4x4 Grid */}
        <div
          className="relative bg-[#0F141C] p-3 rounded-lg border border-slate-700/70 touch-none"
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
            if (Math.abs(dx) < 24 && Math.abs(dy) < 24) return;
            if (Math.abs(dx) > Math.abs(dy)) {
              handleMove(dx > 0 ? 'right' : 'left');
            } else {
              handleMove(dy > 0 ? 'down' : 'up');
            }
          }}
        >
          <div className="grid grid-cols-4 gap-2.5">
            {board.flatMap((row, r) =>
              row.map((val, c) => {
                const colorCls = TILE_COLORS[val] ?? 'bg-[#111827] text-amber-300';
                return (
                  <div
                    key={`${r}-${c}-${val}`}
                    className={`aspect-square rounded-md flex items-center justify-center font-mono-num font-bold transition-transform ${
                      val > 0 ? 'animate-tile-pop' : ''
                    } ${val >= 1024 ? 'text-xl' : val >= 128 ? 'text-2xl' : 'text-3xl'} ${colorCls}`}
                  >
                    {val > 0 ? val : ''}
                  </div>
                );
              })
            )}
          </div>

          {phase === 'title' && (
            <div className="absolute inset-0 bg-[#0F141C]/92 rounded-lg flex flex-col items-center justify-center text-center px-6">
              <h3 className="font-display text-4xl font-bold text-white">2048 Pulse</h3>
              <p className="mt-2 text-sm text-slate-300">
                Slide ceramic tiles to combine matching numbers and climb toward 2048.
              </p>
              <button
                type="button"
                data-start="true"
                onClick={startNewGame}
                className="mt-5 inline-flex items-center gap-2 px-6 py-3 bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold rounded-md transition-colors"
              >
                <Play className="w-4 h-4 fill-current" />
                Start Puzzle
              </button>
              <p className="mt-4 text-xs text-slate-400">Arrows / WASD / Swipe · Z Undo</p>
            </div>
          )}

          {phase === 'gameover' && (
            <div className="absolute inset-0 bg-[#0F141C]/90 rounded-lg flex flex-col items-center justify-center text-center px-6">
              <h3 className="font-display text-3xl font-bold text-white">Board Full</h3>
              <p className="mt-1 text-sm text-amber-300">
                Final score {score} · Max tile {maxTile}
              </p>
              <button
                type="button"
                data-start="true"
                onClick={startNewGame}
                className="mt-5 inline-flex items-center gap-2 px-6 py-2.5 bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold rounded-md"
              >
                <RotateCcw className="w-4 h-4" />
                Play Again
              </button>
            </div>
          )}
        </div>

        {/* Accessible directional pad for mouse/mobile */}
        {phase === 'playing' && (
          <div className="mt-4 flex flex-col items-center gap-1.5">
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Move tiles up"
                onClick={() => handleMove('up')}
                className="w-11 h-10 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-100 flex items-center justify-center"
              >
                <ArrowUp className="w-4 h-4" />
              </button>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Move tiles left"
                onClick={() => handleMove('left')}
                className="w-11 h-10 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-100 flex items-center justify-center"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label="Move tiles down"
                onClick={() => handleMove('down')}
                className="w-11 h-10 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-100 flex items-center justify-center"
              >
                <ArrowDown className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label="Move tiles right"
                onClick={() => handleMove('right')}
                className="w-11 h-10 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-100 flex items-center justify-center"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
            {score > 0 && (
              <button
                type="button"
                onClick={() => {
                  saveCurrentScore(score, board);
                  setPhase('gameover');
                }}
                className="mt-2 text-xs text-slate-400 hover:text-amber-300 underline underline-offset-4 transition-colors"
              >
                Finish &amp; Save Score ({score} pts)
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
