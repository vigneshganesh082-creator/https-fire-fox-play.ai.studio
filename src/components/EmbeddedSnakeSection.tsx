import FoxSnakeCanvas from '../games/FoxSnakeCanvas';
import { Maximize2 } from 'lucide-react';

interface EmbeddedSnakeSectionProps {
  bestScore: number | null;
  onScoreRecorded: (score: number, detail: string) => void;
  onOpenFullscreen: () => void;
}

export default function EmbeddedSnakeSection({
  bestScore,
  onScoreRecorded,
  onOpenFullscreen,
}: EmbeddedSnakeSectionProps) {
  return (
    <section
      id="play-now"
      className="max-w-[1200px] mx-auto px-5 sm:px-8 py-12 border-b border-[#E4E7EC]"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {/* Left: Editorial context */}
        <div className="lg:col-span-5">
          <p className="text-xs font-medium text-[#EA580C]">
            Play Right Here · HTML5 Canvas
          </p>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-[#111318] tracking-tight text-balance">
            Fox Snake
          </h2>
          <p className="mt-3 text-[15px] text-[#525866] leading-relaxed">
            Our retro-modern arcade snake runs directly on the homepage with crisp canvas graphics, rising speed curves, and golden bonus orbs every five ember berries.
          </p>

          <dl className="mt-6 grid grid-cols-2 gap-4 pt-6 border-t border-[#E4E7EC]">
            <div>
              <dt className="text-xs text-[#525866]">Personal Best</dt>
              <dd className="mt-1 font-mono-num text-2xl font-bold text-[#111318]">
                {bestScore !== null ? `${bestScore} pts` : 'Unset'}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#525866]">Scoring</dt>
              <dd className="mt-1 text-sm font-medium text-[#111318]">
                +10 Berry · +45 Gold Orb
              </dd>
            </div>
          </dl>

          <button
            type="button"
            onClick={onOpenFullscreen}
            className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#EA580C] hover:text-[#C2410C] transition-colors"
          >
            <Maximize2 className="w-4 h-4" />
            Open Fox Snake in full stage
          </button>
        </div>

        {/* Right: Live Embedded HTML5 Canvas Game */}
        <div className="lg:col-span-7 bg-white border border-[#E4E7EC] rounded-2xl p-5 sm:p-6">
          <FoxSnakeCanvas
            bestScore={bestScore}
            onScoreRecorded={onScoreRecorded}
            embedded
          />
        </div>
      </div>
    </section>
  );
}
