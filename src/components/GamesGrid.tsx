import { useState } from 'react';
import { Play } from 'lucide-react';
import { GAMES_CATALOG } from '../data/catalog';
import type { GameCategory, GameId } from '../types/arcade';
import { formatScoreValue } from '../utils/scores';
import ArtworkFallback from './ArtworkFallback';
import ColorFlipCover from './ColorFlipCover';
import FoxSnakeCover from './FoxSnakeCover';

interface GamesGridProps {
  bestMap: Record<GameId, number | null>;
  onLaunchGame: (id: GameId) => void;
}

const CATEGORIES: GameCategory[] = ['All', 'Arcade', 'Puzzle', 'Reflex'];

export default function GamesGrid({ bestMap, onLaunchGame }: GamesGridProps) {
  const [category, setCategory] = useState<GameCategory>('All');

  const visibleGames =
    category === 'All'
      ? GAMES_CATALOG
      : GAMES_CATALOG.filter((g) => g.category === category);

  return (
    <section
      id="games"
      className="max-w-[1200px] mx-auto px-5 sm:px-8 py-14 border-b border-[#E4E7EC]"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 mb-8">
        <div>
          <h2 className="font-display text-3xl font-bold text-[#111318] tracking-tight">
            Mini-Game Arcade
          </h2>
          <p className="mt-1.5 text-[15px] text-[#525866]">
            Six bite-sized viral games ready to play immediately — every finished run saves to your score history.
          </p>
        </div>

        {/* Interactive Category Segmented Filter */}
        <div
          role="tablist"
          aria-label="Filter games by category"
          className="inline-flex items-center gap-1 p-1 bg-[#E9ECF1] rounded-lg self-start sm:self-auto"
        >
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategory(cat)}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white text-[#111318] shadow-sm'
                    : 'text-[#525866] hover:text-[#111318]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {visibleGames.map((game) => {
          const best = bestMap[game.id];
          return (
            <article
              key={game.id}
              className="group bg-white border border-[#E4E7EC] rounded-xl overflow-hidden flex flex-col transition-colors hover:border-[#CBD5E1]"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-[#111827] relative">
                {game.coverImage ? (
                  <ArtworkFallback
                    src={game.coverImage}
                    alt={`${game.title} game cover`}
                    fallbackTitle={game.title}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                ) : game.id === 'fox-snake' ? (
                  <FoxSnakeCover className="transition-transform duration-300 group-hover:scale-[1.03]" />
                ) : (
                  <ColorFlipCover className="transition-transform duration-300 group-hover:scale-[1.03]" />
                )}
              </div>

              <div className="p-5 flex-1 flex flex-col">
                <div className="flex items-center gap-2 text-xs text-[#525866]">
                  <span>{game.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{game.roundLength}</span>
                </div>
                <h3 className="mt-1.5 font-display text-xl font-bold text-[#111318]">
                  {game.title}
                </h3>
                <p className="mt-1.5 text-sm text-[#525866] leading-relaxed flex-1">
                  {game.tagline}
                </p>

                <div className="mt-5 pt-4 border-t border-[#F0F2F5] flex items-center justify-between gap-3">
                  <div className="text-xs text-[#525866]">
                    <span>Best </span>
                    <span className="font-mono-num font-semibold text-[#111318]">
                      {best !== null ? formatScoreValue(game.id, best) : '—'}
                    </span>
                  </div>
                  <button
                    type="button"
                    aria-label={`Play ${game.title}`}
                    onClick={() => onLaunchGame(game.id)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#111318] hover:bg-[#EA580C] text-white text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    Play Now
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
