interface NavbarProps {
  onPlayFeatured: () => void;
}

export default function Navbar({ onPlayFeatured }: NavbarProps) {
  return (
    <header className="sticky top-0 z-30 bg-[#F6F7F9] border-b border-[#E4E7EC]">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#top"
          className="font-display text-lg font-extrabold tracking-tight text-[#111318] whitespace-nowrap shrink-0"
        >
          Fire Fox Play
        </a>

        {/* Zone 2: Clean single-line text nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#525866]"
        >
          <a
            href="#play-now"
            className="hover:text-[#111318] transition-colors whitespace-nowrap shrink-0"
          >
            Play Snake
          </a>
          <a
            href="#games"
            className="hover:text-[#111318] transition-colors whitespace-nowrap shrink-0"
          >
            Games
          </a>
          <a
            href="#news"
            className="hover:text-[#111318] transition-colors whitespace-nowrap shrink-0"
          >
            Upcoming News
          </a>
          <a
            href="#scores"
            className="hover:text-[#111318] transition-colors whitespace-nowrap shrink-0"
          >
            Score History
          </a>
        </nav>

        {/* Zone 3: Single primary action */}
        <button
          type="button"
          onClick={onPlayFeatured}
          className="px-4 py-2 bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0"
        >
          Play Featured
        </button>
      </div>
    </header>
  );
}
