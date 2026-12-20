export default function NewsSvgCover({
  theme = 'orbit',
  className = '',
}: {
  theme?: 'orbit' | 'wordcraft' | 'rally' | 'lantern';
  className?: string;
}) {
  if (theme === 'orbit') {
    return (
      <svg viewBox="0 0 400 225" className={`w-full h-full ${className}`} role="img" aria-label="Orbit Pin illustration">
        <rect width="400" height="225" fill="#111827" />
        <ellipse cx="200" cy="112" rx="140" ry="58" fill="none" stroke="#334155" strokeWidth="2" strokeDasharray="6 6" />
        <ellipse cx="200" cy="112" rx="86" ry="34" fill="none" stroke="#475569" strokeWidth="1.5" />
        <circle cx="200" cy="112" r="28" fill="#1E3A8A" />
        <circle cx="192" cy="105" r="8" fill="#60A5FA" fillOpacity="0.4" />
        <circle cx="315" cy="82" r="11" fill="#EA580C" />
        <circle cx="95" cy="144" r="7" fill="#FBBF24" />
      </svg>
    );
  }
  if (theme === 'lantern') {
    return (
      <svg viewBox="0 0 400 225" className={`w-full h-full ${className}`} role="img" aria-label="Lantern Hop illustration">
        <rect width="400" height="225" fill="#1E1B2E" />
        <polygon points="0,225 90,120 175,225" fill="#111827" />
        <polygon points="140,225 260,96 365,225" fill="#0F172A" />
        <circle cx="122" cy="74" r="16" fill="#F97316" fillOpacity="0.22" />
        <rect x="114" y="64" width="16" height="20" rx="4" fill="#FB923C" />
        <circle cx="288" cy="60" r="22" fill="#FBBF24" fillOpacity="0.2" />
        <rect x="278" y="47" width="20" height="25" rx="5" fill="#FBBF24" />
        <circle cx="202" cy="96" r="12" fill="#FDBA74" fillOpacity="0.22" />
        <rect x="196" y="88" width="12" height="16" rx="3" fill="#FEF3C7" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 400 225" className={`w-full h-full ${className}`} role="img" aria-label="Word Sprint illustration">
      <rect width="400" height="225" fill="#0F172A" />
      {[0, 1, 2, 3].map((i) => (
        <g key={i} transform={`translate(${96 + i * 56}, ${i % 2 === 0 ? 78 : 102})`}>
          <rect width="44" height="44" rx="8" fill={i === 1 ? '#EA580C' : '#F8FAFC'} />
          <rect x="12" y="18" width="20" height="8" rx="4" fill={i === 1 ? '#FFFFFF' : '#1E293B'} />
        </g>
      ))}
    </svg>
  );
}
