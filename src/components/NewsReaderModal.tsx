import { useEffect } from 'react';
import { Calendar, X } from 'lucide-react';
import type { NewsArticle } from '../types/arcade';
import ArtworkFallback from './ArtworkFallback';
import NewsSvgCover from './NewsSvgCover';

interface NewsReaderModalProps {
  article: NewsArticle;
  onClose: () => void;
}

export default function NewsReaderModal({ article, onClose }: NewsReaderModalProps) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={article.title}
      className="fixed inset-0 z-50 bg-slate-950/70 flex items-center justify-center p-4 sm:p-6"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl border border-[#E4E7EC] max-w-2xl w-full max-h-[88vh] overflow-y-auto shadow-2xl animate-stage-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative aspect-[16/9] bg-[#0F172A] overflow-hidden">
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
          <button
            type="button"
            aria-label="Close article"
            onClick={onClose}
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-slate-950/80 hover:bg-slate-900 text-white flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#525866]">
            <span>{article.category}</span>
            <span aria-hidden="true">·</span>
            <span>{article.publishedDate}</span>
            <span aria-hidden="true">·</span>
            <span>{article.readTime}</span>
          </div>

          <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#111318] leading-tight text-balance">
            {article.title}
          </h2>

          <div className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-[#EA580C]">
            <Calendar className="w-3.5 h-3.5" />
            Expected Release: {article.releaseWindow}
          </div>

          <div className="mt-6 space-y-4 text-[15px] text-[#374151] leading-relaxed">
            {article.paragraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </div>

          <div className="mt-7 pt-6 border-t border-[#E4E7EC]">
            <h3 className="font-display text-sm font-bold text-[#111318] mb-3">
              Key Highlights
            </h3>
            <ul className="space-y-2 text-sm text-[#525866] list-disc pl-5">
              {article.highlights.map((h, idx) => (
                <li key={idx}>{h}</li>
              ))}
            </ul>
          </div>

          <div className="mt-8 flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 bg-[#111318] hover:bg-[#EA580C] text-white text-sm font-semibold rounded-md transition-colors"
            >
              Close Preview
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
