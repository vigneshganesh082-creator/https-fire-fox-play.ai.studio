export default function FoxSnakeCover({ className = '' }: { className?: string }) {
  return (
    <div className={`w-full h-full bg-[#111827] flex items-center justify-center relative overflow-hidden ${className}`}>
      <svg
        viewBox="0 0 400 300"
        className="w-full h-full"
        role="img"
        aria-label="Fox Snake retro grid cover art"
      >
        <rect width="400" height="300" fill="#111827" />
        {/* Subtle checkerboard */}
        {Array.from({ length: 8 }).map((_, r) =>
          Array.from({ length: 10 }).map((__, c) =>
            (r + c) % 2 === 0 ? (
              <rect key={`${r}-${c}`} x={c * 40} y={r * 38} width="40" height="38" fill="#162033" />
            ) : null
          )
        )}
        {/* Snake trail */}
        <rect x="86" y="190" width="34" height="34" rx="7" fill="#FEF3C7" />
        <rect x="124" y="190" width="34" height="34" rx="7" fill="#D97706" />
        <rect x="162" y="190" width="34" height="34" rx="7" fill="#D97706" />
        <rect x="162" y="152" width="34" height="34" rx="7" fill="#FB923C" />
        <rect x="162" y="114" width="34" height="34" rx="7" fill="#FB923C" />
        <rect x="200" y="114" width="34" height="34" rx="7" fill="#F97316" />
        {/* Fox snake head */}
        <rect x="238" y="114" width="34" height="34" rx="8" fill="#EA580C" />
        <circle cx="261" cy="124" r="3.2" fill="#0F172A" />
        <circle cx="261" cy="138" r="3.2" fill="#0F172A" />
        {/* Golden bonus diamond */}
        <polygon points="325,112 340,131 325,150 310,131" fill="#FBBF24" />
        <circle cx="325" cy="131" r="22" fill="#FBBF24" fillOpacity="0.18" />
        {/* Ember berry */}
        <circle cx="115" cy="95" r="14" fill="#EA580C" />
        <circle cx="111" cy="91" r="4" fill="#FFEDD5" />
      </svg>
    </div>
  );
}
