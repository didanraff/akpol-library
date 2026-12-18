import { useState } from 'react';
import type { JeepMagazineItem } from '../data/jeepMagazines.ts';

interface JeepMagazineCoverProps {
  variant: JeepMagazineItem['coverVariant'];
  title: string;
  className?: string;
}

export function JeepMagazineCover({ variant, title, className = '' }: JeepMagazineCoverProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (variant === 'jimny_photo' && !imgFailed) {
    return (
      <img
        src="/assets/aistudio/image_24508061.png"
        alt={title}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`object-cover bg-slate-900 ${className}`}
      />
    );
  }

  const paletteMap: Record<
    JeepMagazineItem['coverVariant'],
    { bg: string; body: string; accent: string; stripe: string; badge: string }
  > = {
    jimny_photo: {
      bg: 'from-emerald-950 via-slate-900 to-slate-950',
      body: '#A3E635',
      accent: '#FACC15',
      stripe: '#365314',
      badge: 'JIMNY 4x4 EDITION',
    },
    classic_red: {
      bg: 'from-stone-800 via-stone-900 to-neutral-950',
      body: '#DC2626',
      accent: '#FCA5A5',
      stripe: '#991B1B',
      badge: 'KLASIK 4x4 ARCHIVE',
    },
    wrangler_trail: {
      bg: 'from-slate-800 via-[#0F2942] to-slate-950',
      body: '#E2E8F0',
      accent: '#F59E0B',
      stripe: '#1E3A5F',
      badge: 'WRANGLER RUBICON',
    },
    cherokee_test: {
      bg: 'from-zinc-800 via-slate-900 to-zinc-950',
      body: '#F8FAFC',
      accent: '#EF4444',
      stripe: '#334155',
      badge: 'UJI RANGKA ANCAP',
    },
    gladiator_overland: {
      bg: 'from-amber-950 via-stone-900 to-slate-950',
      body: '#D97706',
      accent: '#FDE68A',
      stripe: '#78350F',
      badge: 'OVERLAND 4x4',
    },
  };

  const p = paletteMap[variant];
  const isPickup = variant === 'gladiator_overland';

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br ${p.bg} flex items-center justify-center select-none ${className}`}
      role="img"
      aria-label={title}
    >
      {/* Subtle garage / terrain horizon */}
      <svg
        viewBox="0 0 400 240"
        className="h-full w-full"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`ground-${variant}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={p.stripe} stopOpacity="0.4" />
            <stop offset="100%" stopColor="#020617" stopOpacity="0.9" />
          </linearGradient>
        </defs>

        {/* Background mountain / workshop beams */}
        <path
          d="M0 165 L75 112 L150 155 L245 96 L330 145 L400 118 L400 240 L0 240 Z"
          fill={p.stripe}
          fillOpacity="0.32"
        />
        <rect x="0" y="172" width="400" height="68" fill={`url(#ground-${variant})`} />

        {/* 4x4 Jeep / SUV Silhouette */}
        <g transform="translate(68, 72)">
          {/* Spare Tire at Rear */}
          <rect x="4" y="54" width="12" height="36" rx="4" fill="#0F172A" stroke="#475569" strokeWidth="2" />

          {/* Main Body / Cabin */}
          {isPickup ? (
            <>
              {/* Gladiator Pickup */}
              <path
                d="M18 68 L18 52 L80 52 L98 22 L176 22 L196 52 L248 56 L254 88 L18 88 Z"
                fill={p.body}
              />
              <path d="M104 28 L134 28 L134 50 L92 50 Z" fill="#0F172A" fillOpacity="0.82" />
              <path d="M142 28 L172 28 L188 50 L142 50 Z" fill="#0F172A" fillOpacity="0.82" />
            </>
          ) : (
            <>
              {/* Classic Boxy 4x4 Jeep / Jimny */}
              <path
                d="M18 88 L18 54 L28 22 L166 22 L188 52 L246 56 L252 88 Z"
                fill={p.body}
              />
              <path d="M36 28 L88 28 L88 50 L30 50 Z" fill="#0F172A" fillOpacity="0.85" />
              <path d="M96 28 L160 28 L178 50 L96 50 Z" fill="#0F172A" fillOpacity="0.85" />
            </>
          )}

          {/* Wheel Arches */}
          <path d="M34 92 A28 28 0 0 1 90 92 Z" fill="#0F172A" />
          <path d="M178 92 A28 28 0 0 1 234 92 Z" fill="#0F172A" />

          {/* Front Headlight & Grille Accent */}
          <rect x="242" y="60" width="9" height="10" rx="2" fill={p.accent} />
          <rect x="14" y="88" width="242" height="7" rx="3" fill="#1E293B" />

          {/* Rugged Off-Road Tires */}
          <circle cx="62" cy="96" r="24" fill="#090D16" stroke="#334155" strokeWidth="4" />
          <circle cx="62" cy="96" r="11" fill="#64748B" />
          <circle cx="62" cy="96" r="4" fill="#0F172A" />

          <circle cx="206" cy="96" r="24" fill="#090D16" stroke="#334155" strokeWidth="4" />
          <circle cx="206" cy="96" r="11" fill="#64748B" />
          <circle cx="206" cy="96" r="4" fill="#0F172A" />
        </g>

        {/* Subtle editorial frame tag at top-left */}
        <rect x="16" y="14" width="132" height="20" rx="4" fill="#0F172A" fillOpacity="0.72" />
        <text
          x="24"
          y="28"
          fill="#F8FAFC"
          fontSize="9"
          fontFamily="monospace"
          fontWeight="600"
          letterSpacing="0.8"
        >
          {p.badge}
        </text>
      </svg>
    </div>
  );
}
