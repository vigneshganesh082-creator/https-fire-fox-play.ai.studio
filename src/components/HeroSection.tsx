import { ArrowDownRight, Play } from 'lucide-react';
import { HERO_ART_SRC } from '../data/catalog';
import ArtworkFallback from './ArtworkFallback';

interface HeroSectionProps {
  totalRuns: number;
  gamesCount: number;
  onPlayFeatured: () => void;
}

export default function HeroSection({
  totalRuns,
  gamesCount,
  onPlayFeatured,
}: HeroSectionProps) {
  return (
    <section id="top" className="max-w-[1200px] mx-auto px-5 sm:px-8 pt-6 pb-8">
      <div className="relative rounded-2xl overflow-hidden bg-[#0F172A] min-h-[380px] sm:min-h-[420px] flex items-end">
        <ArtworkFallback
          src={HERO_ART_SRC}
          alt="Fire fox leaping across floating slate stone platforms at twilight"
          fallbackTitle="Fire Fox Play"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        {/* Measured scrim for crisp WCAG AA legibility over twilight key art */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0F172A]/95 via-[#0F172A]/84 sm:via-[#0F172A]/72 to-[#0F172A]/45 sm:to-[#0F172A]/15" />

        <div className="relative z-10 max-w-xl px-7 sm:px-12 py-10 sm:py-12">
          <p className="text-xs font-medium text-amber-300 tracking-wide">
            Fire Fox Play · {gamesCount} Instant Mini-Games · {totalRuns} Scores Saved
          </p>
          <h1 className="mt-3 font-display text-4xl sm:text-5xl font-extrabold text-white tracking-tight leading-[1.08] text-balance">
            Fast viral games, fresh drops, every score kept.
          </h1>
          <p className="mt-4 text-[15px] text-slate-200/90 leading-relaxed max-w-md">
            Jump straight into retro HTML5 canvas Snake below, launch quick arcade challenges, and catch early news on upcoming Fire Fox Play releases.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onPlayFeatured}
              className="inline-flex items-center gap-2 px-5 py-3 bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold rounded-md transition-colors whitespace-nowrap"
            >
              <Play className="w-4 h-4 fill-current" />
              Play Ember Runner
            </button>
            <a
              href="#play-now"
              className="inline-flex items-center gap-1.5 px-5 py-3 bg-white/10 hover:bg-white/20 text-white text-sm font-medium rounded-md border border-white/20 transition-colors whitespace-nowrap"
            >
              Play Snake Below
              <ArrowDownRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
