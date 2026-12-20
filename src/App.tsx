import { useCallback, useEffect, useState } from 'react';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import EmbeddedSnakeSection from './components/EmbeddedSnakeSection';
import GamesGrid from './components/GamesGrid';
import NewsSection from './components/NewsSection';
import ScoreHistorySection from './components/ScoreHistorySection';
import GameStageModal from './components/GameStageModal';
import NewsReaderModal from './components/NewsReaderModal';
import ConfirmDialog from './components/ConfirmDialog';
import { GAMES_CATALOG, getGameById } from './data/catalog';
import type { GameId, NewsArticle, ScoreEntry } from './types/arcade';
import {
  computeSummaryStats,
  createScoreEntry,
  formatScoreValue,
  loadScoreHistory,
  saveScoreHistory,
} from './utils/scores';

export default function App() {
  const [scores, setScores] = useState<ScoreEntry[]>(() => loadScoreHistory());
  const [activeGame, setActiveGame] = useState<{ id: GameId; autoStart: boolean } | null>(null);
  const [activeArticle, setActiveArticle] = useState<NewsArticle | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Support ?autostart=1 to jump directly into the featured runner game
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      const requested = params.get('game') as GameId | null;
      const valid = GAMES_CATALOG.some((g) => g.id === requested);
      setActiveGame({ id: valid && requested ? requested : 'ember-runner', autoStart: true });
    }
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(t);
  }, [toast]);

  const handleScoreRecorded = useCallback((gameId: GameId, score: number, detail: string) => {
    setScores((prev) => {
      const { nextHistory, isNewBest } = createScoreEntry(prev, gameId, score, detail);
      saveScoreHistory(nextHistory);
      const title = getGameById(gameId).title;
      const formatted = formatScoreValue(gameId, score);
      setToast(
        isNewBest
          ? `New personal best in ${title}: ${formatted}`
          : `Saved ${title} score: ${formatted}`
      );
      return nextHistory;
    });
  }, []);

  const handleClearScores = useCallback(() => {
    setScores([]);
    saveScoreHistory([]);
    setConfirmClear(false);
    setToast('Score history cleared.');
  }, []);

  const summary = computeSummaryStats(scores);

  return (
    <div className="min-h-screen bg-[#F6F7F9] text-[#111318] flex flex-col">
      <Navbar onPlayFeatured={() => setActiveGame({ id: 'ember-runner', autoStart: false })} />

      <main className="flex-1">
        <HeroSection
          totalRuns={summary.totalRuns}
          gamesCount={GAMES_CATALOG.length}
          onPlayFeatured={() => setActiveGame({ id: 'ember-runner', autoStart: false })}
        />

        {/* Directly embedded HTML5 Canvas mini-game on the homepage */}
        <EmbeddedSnakeSection
          bestScore={summary.bestMap['fox-snake']}
          onScoreRecorded={(score, detail) => handleScoreRecorded('fox-snake', score, detail)}
          onOpenFullscreen={() => setActiveGame({ id: 'fox-snake', autoStart: false })}
        />

        <GamesGrid
          bestMap={summary.bestMap}
          onLaunchGame={(id) => setActiveGame({ id, autoStart: false })}
        />

        <NewsSection onSelectArticle={(article) => setActiveArticle(article)} />

        <ScoreHistorySection
          entries={scores}
          onClearRequest={() => setConfirmClear(true)}
          onPlayGame={(id) => setActiveGame({ id, autoStart: false })}
        />
      </main>

      <footer className="border-t border-[#E4E7EC] bg-white">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#525866]">
          <div className="flex items-center gap-3">
            <span className="font-display font-bold text-[#111318] text-sm">Fire Fox Play</span>
            <span aria-hidden="true">·</span>
            <span>All scores saved locally in your browser</span>
          </div>
          <nav className="flex items-center gap-5">
            <a href="#play-now" className="hover:text-[#111318] transition-colors">Play Snake</a>
            <a href="#games" className="hover:text-[#111318] transition-colors">Games</a>
            <a href="#news" className="hover:text-[#111318] transition-colors">Upcoming News</a>
            <a href="#scores" className="hover:text-[#111318] transition-colors">Score History</a>
          </nav>
        </div>
      </footer>

      {/* Active Full-Stage Mini-Game Modal */}
      {activeGame && (
        <GameStageModal
          gameId={activeGame.id}
          bestScore={summary.bestMap[activeGame.id]}
          autoStart={activeGame.autoStart}
          onScoreRecorded={handleScoreRecorded}
          onClose={() => setActiveGame(null)}
        />
      )}

      {/* Upcoming News Reader Modal */}
      {activeArticle && (
        <NewsReaderModal
          article={activeArticle}
          onClose={() => setActiveArticle(null)}
        />
      )}

      {/* In-App Clear History Confirmation */}
      {confirmClear && (
        <ConfirmDialog
          title="Clear score history?"
          message="This removes all saved game scores and personal bests stored on this device. This action cannot be undone."
          confirmLabel="Clear History"
          onConfirm={handleClearScores}
          onCancel={() => setConfirmClear(false)}
        />
      )}

      {/* Quiet Score Saved Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-lg bg-[#111318] text-white text-xs font-medium shadow-xl border border-slate-700 whitespace-nowrap"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
