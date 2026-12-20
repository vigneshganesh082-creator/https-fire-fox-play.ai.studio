import { useEffect } from 'react';
import { X } from 'lucide-react';
import { getGameById } from '../data/catalog';
import type { GameId } from '../types/arcade';
import EmberRunnerGame from '../games/EmberRunnerGame';
import TileStackGame from '../games/TileStackGame';
import Game2048 from '../games/Game2048';
import ReactionRushGame from '../games/ReactionRushGame';
import ColorFlipGame from '../games/ColorFlipGame';
import FoxSnakeCanvas from '../games/FoxSnakeCanvas';

interface GameStageModalProps {
  gameId: GameId;
  bestScore: number | null;
  autoStart?: boolean;
  onScoreRecorded: (gameId: GameId, score: number, detail: string) => void;
  onClose: () => void;
}

export default function GameStageModal({
  gameId,
  bestScore,
  autoStart = false,
  onScoreRecorded,
  onClose,
}: GameStageModalProps) {
  const meta = getGameById(gameId);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
      delete document.body.dataset.state;
    };
  }, []);

  const handleScore = (score: number, detail: string) => {
    onScoreRecorded(gameId, score, detail);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${meta.title} game stage`}
      className="fixed inset-0 z-50 bg-[#0B0F19] flex flex-col animate-stage-in"
    >
      {/* Minimal Stage Header — stays out of the active playfield */}
      <div className="shrink-0 h-14 px-4 sm:px-6 border-b border-slate-800 bg-[#0F172A] flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <h2 className="font-display text-base sm:text-lg font-bold text-white truncate">
            {meta.title}
          </h2>
          <span className="hidden sm:inline text-xs text-slate-400 truncate">
            {meta.controlsHint}
          </span>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
        >
          <X className="w-4 h-4" />
          Back to Portal
        </button>
      </div>

      {/* Full Playable Game Stage */}
      <div className="flex-1 min-h-0 flex items-center justify-center overflow-auto bg-[#0F172A] p-3 sm:p-6">
        {gameId === 'ember-runner' && (
          <EmberRunnerGame
            bestScore={bestScore}
            autoStart={autoStart}
            onScoreRecorded={handleScore}
          />
        )}
        {gameId === 'tile-stack' && (
          <TileStackGame
            bestScore={bestScore}
            autoStart={autoStart}
            onScoreRecorded={handleScore}
          />
        )}
        {gameId === '2048-pulse' && (
          <Game2048
            bestScore={bestScore}
            autoStart={autoStart}
            onScoreRecorded={handleScore}
          />
        )}
        {gameId === 'reaction-rush' && (
          <ReactionRushGame
            bestScore={bestScore}
            autoStart={autoStart}
            onScoreRecorded={handleScore}
          />
        )}
        {gameId === 'color-flip' && (
          <ColorFlipGame
            bestScore={bestScore}
            autoStart={autoStart}
            onScoreRecorded={handleScore}
          />
        )}
        {gameId === 'fox-snake' && (
          <FoxSnakeCanvas
            bestScore={bestScore}
            onScoreRecorded={handleScore}
            embedded={false}
          />
        )}
      </div>
    </div>
  );
}
