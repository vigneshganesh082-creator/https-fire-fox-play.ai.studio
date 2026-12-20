import { useState } from 'react';
import { Gamepad2 } from 'lucide-react';

interface ArtworkFallbackProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle: string;
}

export default function ArtworkFallback({
  src,
  alt,
  className = '',
  fallbackTitle,
}: ArtworkFallbackProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#1E293B] via-[#0F172A] to-[#431407] text-slate-200 p-4 text-center ${className}`}
      >
        <Gamepad2 className="w-8 h-8 text-[#EA580C] mb-2" />
        <span className="font-display text-sm font-semibold">{fallbackTitle}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
