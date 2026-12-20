import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { UPCOMING_NEWS } from '../data/catalog';
import type { NewsArticle, NewsCategory } from '../types/arcade';
import ArtworkFallback from './ArtworkFallback';
import NewsSvgCover from './NewsSvgCover';

interface NewsSectionProps {
  onSelectArticle: (article: NewsArticle) => void;
}

const NEWS_TABS: NewsCategory[] = ['All', 'Racing', 'Puzzle', 'Arcade', 'Updates'];

export default function NewsSection({ onSelectArticle }: NewsSectionProps) {
  const [filter, setFilter] = useState<NewsCategory>('All');

  const items =
    filter === 'All'
      ? UPCOMING_NEWS
      : UPCOMING_NEWS.filter((n) => n.category === filter);

  const featured = filter === 'All' ? items[0] : null;
  const rest = featured ? items.slice(1) : items;

  return (
    <section
      id="news"
      className="max-w-[1200px] mx-auto px-5 sm:px-8 py-14 border-b border-[#E4E7EC]"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 mb-8">
        <div>
          <h2 className="font-display text-3xl font-bold text-[#111318] tracking-tight">
            Upcoming Games News
          </h2>
          <p className="mt-1.5 text-[15px] text-[#525866]">
            First looks, launch windows, and feature previews arriving soon on Fire Fox Play.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Filter upcoming game news"
          className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#E9ECF1] rounded-lg self-start sm:self-auto"
        >
          {NEWS_TABS.map((tab) => {
            const active = filter === tab;
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(tab)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white text-[#111318] shadow-sm'
                    : 'text-[#525866] hover:text-[#111318]'
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>
      </div>

      {/* Featured Lead Story */}
      {featured && (
        <article className="mb-8 bg-white border border-[#E4E7EC] rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 bg-[#0F172A] aspect-[16/9] lg:aspect-auto lg:min-h-[300px] overflow-hidden">
            {featured.coverImage ? (
              <ArtworkFallback
                src={featured.coverImage}
                alt={featured.title}
                fallbackTitle={featured.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <NewsSvgCover theme={featured.coverTheme} />
            )}
          </div>
          <div className="lg:col-span-5 p-7 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#525866]">
                <span>{featured.category}</span>
                <span aria-hidden="true">·</span>
                <span>Arriving {featured.releaseWindow}</span>
                <span aria-hidden="true">·</span>
                <span>{featured.readTime}</span>
              </div>
              <h3 className="mt-3 font-display text-2xl sm:text-[26px] font-bold text-[#111318] leading-snug text-balance">
                {featured.title}
              </h3>
              <p className="mt-3 text-sm text-[#525866] leading-relaxed">
                {featured.summary}
              </p>
            </div>

            <div className="mt-6 pt-5 border-t border-[#F0F2F5] flex items-center justify-between">
              <span className="text-xs text-[#525866]">{featured.publishedDate}</span>
              <button
                type="button"
                onClick={() => onSelectArticle(featured)}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#EA580C] hover:text-[#C2410C] transition-colors whitespace-nowrap"
              >
                Read Preview
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </article>
      )}

      {/* Secondary News Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {rest.map((article) => (
          <article
            key={article.id}
            className="bg-white border border-[#E4E7EC] rounded-xl overflow-hidden flex flex-col"
          >
            <div className="aspect-[16/9] bg-[#111827] overflow-hidden">
              {article.coverImage ? (
                <ArtworkFallback
                  src={article.coverImage}
                  alt={article.title}
                  fallbackTitle={article.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <NewsSvgCover theme={article.coverTheme} />
              )}
            </div>
            <div className="p-5 flex-1 flex flex-col">
              <div className="flex items-center gap-2 text-xs text-[#525866]">
                <span>{article.category}</span>
                <span aria-hidden="true">·</span>
                <span>{article.releaseWindow}</span>
              </div>
              <h3 className="mt-2 font-display text-lg font-bold text-[#111318] leading-snug">
                {article.title}
              </h3>
              <p className="mt-2 text-sm text-[#525866] leading-relaxed flex-1">
                {article.summary}
              </p>
              <div className="mt-4 pt-4 border-t border-[#F0F2F5] flex items-center justify-between">
                <span className="text-xs text-[#525866]">{article.publishedDate}</span>
                <button
                  type="button"
                  onClick={() => onSelectArticle(article)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#111318] hover:text-[#EA580C] transition-colors whitespace-nowrap"
                >
                  Read More
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
