import { useState } from 'react';
import { Trash2, Trophy } from 'lucide-react';
import { GAMES_CATALOG, getGameById } from '../data/catalog';
import type { GameId, ScoreEntry } from '../types/arcade';
import {
  computeSummaryStats,
  filterAndSortScores,
  formatScoreValue,
  formatShortDate,
  type ScoreSortKey,
} from '../utils/scores';

interface ScoreHistorySectionProps {
  entries: ScoreEntry[];
  onClearRequest: () => void;
  onPlayGame: (id: GameId) => void;
}

export default function ScoreHistorySection({
  entries,
  onClearRequest,
  onPlayGame,
}: ScoreHistorySectionProps) {
  const [gameFilter, setGameFilter] = useState<GameId | 'all'>('all');
  const [sortBy, setSortBy] = useState<ScoreSortKey>('date');

  const summary = computeSummaryStats(entries);
  const rows = filterAndSortScores(entries, gameFilter, sortBy);

  return (
    <section id="scores" className="max-w-[1200px] mx-auto px-5 sm:px-8 py-14">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <h2 className="font-display text-3xl font-bold text-[#111318] tracking-tight">
            Score History
          </h2>
          <p className="mt-1.5 text-[15px] text-[#525866]">
            Stored locally on this device. Every finished game updates your personal bests automatically.
          </p>
        </div>

        <button
          type="button"
          disabled={entries.length === 0}
          onClick={onClearRequest}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#E4E7EC] bg-white hover:bg-rose-50 hover:border-rose-200 hover:text-rose-700 disabled:opacity-40 text-xs font-semibold text-[#525866] rounded-md transition-colors self-start sm:self-auto whitespace-nowrap"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Clear History
        </button>
      </div>

      {/* Personal Best Summary Row */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-8">
        {GAMES_CATALOG.map((game) => {
          const best = summary.bestMap[game.id];
          return (
            <button
              key={game.id}
              type="button"
              onClick={() => setGameFilter(gameFilter === game.id ? 'all' : game.id)}
              className={`text-left p-4 rounded-xl border transition-colors ${
                gameFilter === game.id
                  ? 'bg-[#111318] border-[#111318] text-white'
                  : 'bg-white border-[#E4E7EC] text-[#111318] hover:border-[#CBD5E1]'
              }`}
            >
              <div
                className={`text-xs truncate ${
                  gameFilter === game.id ? 'text-slate-300' : 'text-[#525866]'
                }`}
              >
                {game.title}
              </div>
              <div className="mt-1 font-mono-num text-lg font-bold">
                {best !== null ? formatScoreValue(game.id, best) : '—'}
              </div>
            </button>
          );
        })}
      </div>

      {/* Filter & Sort Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
        <div className="flex items-center gap-3 text-sm">
          <label htmlFor="score-game-filter" className="text-xs font-medium text-[#525866]">
            Game
          </label>
          <select
            id="score-game-filter"
            value={gameFilter}
            onChange={(e) => setGameFilter(e.target.value as GameId | 'all')}
            className="px-3 py-1.5 bg-white border border-[#E4E7EC] rounded-md text-xs font-medium text-[#111318] focus:outline-none focus:ring-2 focus:ring-[#EA580C]/30"
          >
            <option value="all">All Games ({entries.length})</option>
            {GAMES_CATALOG.map((g) => (
              <option key={g.id} value={g.id}>
                {g.title}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-3 text-sm">
          <label htmlFor="score-sort" className="text-xs font-medium text-[#525866]">
            Sort by
          </label>
          <select
            id="score-sort"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as ScoreSortKey)}
            className="px-3 py-1.5 bg-white border border-[#E4E7EC] rounded-md text-xs font-medium text-[#111318] focus:outline-none focus:ring-2 focus:ring-[#EA580C]/30"
          >
            <option value="date">Most Recent</option>
            <option value="score">Best Score</option>
            <option value="game">Game Name</option>
          </select>
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-white border border-[#E4E7EC] rounded-xl overflow-hidden">
        {rows.length === 0 ? (
          <div className="py-14 px-6 text-center">
            <Trophy className="w-8 h-8 text-slate-300 mx-auto mb-3" />
            <h3 className="font-display text-lg font-bold text-[#111318]">
              No scores recorded yet
            </h3>
            <p className="mt-1 text-sm text-[#525866]">
              {gameFilter === 'all'
                ? 'Play any mini-game above to start logging your personal bests.'
                : `Finish a round of ${getGameById(gameFilter).title} to save your first score.`}
            </p>
            <button
              type="button"
              onClick={() => onPlayGame(gameFilter === 'all' ? 'fox-snake' : gameFilter)}
              className="mt-5 px-5 py-2.5 bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-semibold rounded-md transition-colors"
            >
              Play {gameFilter === 'all' ? 'Fox Snake' : getGameById(gameFilter).title}
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E4E7EC] bg-[#F9FAFB] text-xs font-semibold text-[#525866]">
                  <th className="py-3 px-5">Game</th>
                  <th className="py-3 px-5">Score</th>
                  <th className="py-3 px-5">Summary</th>
                  <th className="py-3 px-5 text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F2F5] text-sm">
                {rows.map((entry) => {
                  const meta = getGameById(entry.gameId);
                  return (
                    <tr key={entry.id} className="hover:bg-[#F9FAFB] transition-colors">
                      <td className="py-3.5 px-5 font-medium text-[#111318] whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onPlayGame(entry.gameId)}
                          className="hover:text-[#EA580C] transition-colors text-left"
                        >
                          {meta.title}
                        </button>
                      </td>
                      <td className="py-3.5 px-5 font-mono-num font-bold text-[#111318] whitespace-nowrap">
                        {formatScoreValue(entry.gameId, entry.score)}
                        {entry.isBest && (
                          <span className="ml-2 text-xs font-sans font-medium text-[#EA580C]">
                            Best
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-5 text-[#525866]">{entry.detail}</td>
                      <td className="py-3.5 px-5 text-right font-mono-num text-xs text-[#525866] whitespace-nowrap">
                        {formatShortDate(entry.playedAt)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
