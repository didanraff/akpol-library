import { useState } from 'react';

interface LibraryArtworkProps {
  variant?: 'hall' | 'nook';
  alt?: string;
  className?: string;
}

const ARTWORK_SOURCES: Record<'hall' | 'nook', string> = {
  hall: '/src/assets/images/library_aesthetic_hall_1797573709295.jpg',
  nook: '/src/assets/images/library_reading_nook_1797573709794.jpg',
};

export function LibraryArtwork({
  variant = 'hall',
  alt = 'Interior Estetik Dans Library',
  className = '',
}: LibraryArtworkProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`relative overflow-hidden bg-gradient-to-br from-slate-800 via-[#1E3A5F] to-slate-950 flex items-center justify-center p-4 ${className}`}
        aria-label={alt}
      >
        <svg
          viewBox="0 0 240 160"
          className="h-full w-full max-w-[200px] opacity-90"
          aria-hidden="true"
        >
          <path
            d="M40 144V74a80 80 0 0 1 160 0v70"
            fill="none"
            stroke="#CBD5E1"
            strokeOpacity="0.35"
            strokeWidth="2"
          />
          <rect x="64" y="88" width="24" height="52" rx="3" fill="#E2E8F0" fillOpacity="0.22" />
          <rect x="94" y="76" width="26" height="64" rx="3" fill="#F59E0B" fillOpacity="0.45" />
          <rect x="126" y="84" width="22" height="56" rx="3" fill="#E2E8F0" fillOpacity="0.28" />
          <rect x="154" y="92" width="24" height="48" rx="3" fill="#E2E8F0" fillOpacity="0.18" />
        </svg>
      </div>
    );
  }

  return (
    <img
      src={ARTWORK_SOURCES[variant]}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
}
