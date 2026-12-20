export default function ColorFlipCover({ className = '' }: { className?: string }) {
  return (
    <div
      className={`w-full h-full bg-[#151923] flex items-center justify-center relative overflow-hidden ${className}`}
    >
      <svg
        viewBox="0 0 400 300"
        className="w-full h-full"
        role="img"
        aria-label="Color Flip geometric game cover"
      >
        <rect width="400" height="300" fill="#151923" />
        <circle cx="80" cy="60" r="95" fill="#1E293B" />
        <circle cx="330" cy="250" r="110" fill="#1D2330" />
        <rect x="64" y="88" width="118" height="124" rx="14" fill="#EA580C" transform="rotate(-8 123 150)" />
        <rect x="218" y="88" width="118" height="124" rx="14" fill="#38BDF8" transform="rotate(8 277 150)" />
        <rect x="148" y="76" width="104" height="148" rx="14" fill="#FFFFFF" />
        <circle cx="200" cy="126" r="24" fill="#FBBF24" />
        <rect x="172" y="168" width="56" height="10" rx="5" fill="#111318" />
        <rect x="182" y="186" width="36" height="8" rx="4" fill="#64748B" />
      </svg>
    </div>
  );
}
