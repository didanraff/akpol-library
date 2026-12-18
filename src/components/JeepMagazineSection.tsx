import { ArrowUpRight, BookOpen, Calendar, Clock, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  JEEP_GRID_MAGAZINES,
  JEEP_HERO_MAGAZINE,
  JEEP_TRENDING_ARTICLES,
  type JeepMagazineCategory,
  type JeepMagazineItem,
  type JeepTrendingArticle,
} from '../data/jeepMagazines.ts';
import { JeepMagazineCover } from './JeepMagazineCover.tsx';

interface JeepMagazineSectionProps {
  showHeader?: boolean;
  onSearchInCatalog?: (keyword: string) => void;
}

export function JeepMagazineSection({
  showHeader = true,
  onSearchInCatalog,
}: JeepMagazineSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<'Semua' | JeepMagazineCategory>('Semua');
  const [activeMagazine, setActiveMagazine] = useState<JeepMagazineItem | null>(null);
  const [activeTrending, setActiveTrending] = useState<JeepTrendingArticle | null>(null);

  const filteredGrid = useMemo(() => {
    if (selectedCategory === 'Semua') return JEEP_GRID_MAGAZINES;
    return JEEP_GRID_MAGAZINES.filter((m) => m.category === selectedCategory);
  }, [selectedCategory]);

  const showHero = selectedCategory === 'Semua' || JEEP_HERO_MAGAZINE.category === selectedCategory;

  return (
    <section className="rounded-2xl border border-slate-200/90 bg-white/95 backdrop-blur-xs p-6">
      {showHeader && (
        <div className="flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold text-red-600">
              Rak Redaksi Otomotif · Dans Library
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900 text-balance">
              Majalah Jeep &amp; Otomotif 4x4
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Kumpulan edisi majalah uji jalan Jeep, Jimny, SUV 4x4, dan ulasan teknis otomotif terbaru.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-100 p-1 self-start sm:self-auto">
            {(['Semua', 'Jeep 4x4', 'Jimny & Klasik', 'Uji Coba & Review'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  selectedCategory === cat
                    ? 'bg-white text-slate-900 shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 2-Column Editorial Layout matching Automotive News / Magazine Reference */}
      <div className={`${showHeader ? 'mt-6' : ''} grid grid-cols-1 gap-8 lg:grid-cols-12 items-start`}>
        {/* Left Column: Hero Magazine + 2x2 Grid */}
        <div className="lg:col-span-7 space-y-6">
          {showHero && (
            <article
              onClick={() => setActiveMagazine(JEEP_HERO_MAGAZINE)}
              className="group cursor-pointer"
            >
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-900 aspect-[16/9]">
                <JeepMagazineCover
                  variant={JEEP_HERO_MAGAZINE.coverVariant}
                  title={JEEP_HERO_MAGAZINE.title}
                  className="h-full w-full transition-transform duration-300 group-hover:scale-[1.02]"
                />
              </div>
              <div className="mt-3">
                <p className="text-xs text-slate-500 tabular-nums">
                  {JEEP_HERO_MAGAZINE.issueNumber} · {JEEP_HERO_MAGAZINE.category} ·{' '}
                  {JEEP_HERO_MAGAZINE.readMinutes} menit baca
                </p>
                <h3 className="mt-1.5 font-display text-xl sm:text-2xl font-bold leading-snug text-slate-900 group-hover:text-red-700 transition-colors text-balance">
                  {JEEP_HERO_MAGAZINE.title}
                </h3>
                <p className="mt-1.5 text-sm text-slate-600 line-clamp-2">
                  {JEEP_HERO_MAGAZINE.subtitle}
                </p>
              </div>
            </article>
          )}

          {/* 2x2 Grid of Jeep Magazine Cards */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 border-t border-slate-100 pt-5">
            {filteredGrid.map((mag) => (
              <article
                key={mag.id}
                onClick={() => setActiveMagazine(mag)}
                className="group cursor-pointer flex flex-col"
              >
                <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-900 aspect-[16/10]">
                  <JeepMagazineCover
                    variant={mag.coverVariant}
                    title={mag.title}
                    className="h-full w-full transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                </div>
                <p className="mt-2.5 text-[11px] font-medium text-slate-500 tabular-nums">
                  {mag.issueNumber} · {mag.category}
                </p>
                <h4 className="mt-1 font-display text-sm sm:text-base font-bold leading-snug text-slate-900 group-hover:text-red-700 transition-colors line-clamp-3">
                  {mag.title}
                </h4>
              </article>
            ))}
          </div>
        </div>

        {/* Right Column: Numbered 1-6 Popular Automotive Magazine List */}
        <div className="lg:col-span-5 lg:border-l lg:border-slate-100 lg:pl-7">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h3 className="font-display text-base font-bold text-slate-900">
              Artikel &amp; Majalah Jeep Terpopuler
            </h3>
            <span className="font-mono text-xs font-medium text-red-600 tabular-nums">
              Top {JEEP_TRENDING_ARTICLES.length}
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {JEEP_TRENDING_ARTICLES.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTrending(item)}
                className="group flex w-full items-start gap-4 py-4 text-left transition-colors hover:bg-slate-50/70 rounded-lg px-2 -mx-2"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-red-600 font-display text-sm font-bold text-white tabular-nums mt-0.5">
                  {item.rank}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-display text-sm font-semibold leading-snug text-slate-900 group-hover:text-red-700 transition-colors">
                    {item.title}
                  </p>
                  <p className="mt-1 text-xs text-slate-500 tabular-nums">
                    {item.edition} · {item.category}
                  </p>
                </div>
              </button>
            ))}
          </div>

          {onSearchInCatalog && (
            <div className="mt-4 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => onSearchInCatalog('Jeep')}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F2942] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#163A5C] transition-colors whitespace-nowrap"
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>Pinjam Edisi Cetak Jeep di Katalog</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Magazine Reader Modal */}
      {activeMagazine && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-xl">
            <div className="relative h-60 w-full overflow-hidden bg-slate-900">
              <JeepMagazineCover
                variant={activeMagazine.coverVariant}
                title={activeMagazine.title}
                className="h-full w-full"
              />
              <button
                type="button"
                onClick={() => setActiveMagazine(null)}
                aria-label="Tutup pembaca majalah"
                className="absolute right-4 top-4 rounded-full bg-slate-950/70 p-2 text-white hover:bg-slate-950"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 tabular-nums">
                  <span className="font-semibold text-red-600">{activeMagazine.issueNumber}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeMagazine.category}</span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    {activeMagazine.publishedAt}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {activeMagazine.readMinutes} menit baca
                  </span>
                </div>
                <h3 className="mt-2 font-display text-xl font-bold text-slate-900 text-balance">
                  {activeMagazine.title}
                </h3>
                <p className="mt-1 text-xs text-slate-500">Penulis: {activeMagazine.author}</p>
              </div>

              {/* Technical Specs Strip */}
              <div className="grid grid-cols-2 gap-3 border-y border-slate-100 py-4 sm:grid-cols-4">
                <div>
                  <p className="text-[11px] text-slate-500">Mesin</p>
                  <p className="mt-0.5 text-xs font-semibold text-slate-900">
                    {activeMagazine.specs.engine}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-500">Penggerak</p>
                  <p className="mt-0.5 text-xs font-semibold text-slate-900">
                    {activeMagazine.specs.drivetrain}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-500">Torsi Puncak</p>
                  <p className="mt-0.5 font-mono text-xs font-semibold text-slate-900 tabular-nums">
                    {activeMagazine.specs.torque}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-500">Ground Clearance</p>
                  <p className="mt-0.5 font-mono text-xs font-semibold text-slate-900 tabular-nums">
                    {activeMagazine.specs.clearance}
                  </p>
                </div>
              </div>

              <p className="text-sm leading-relaxed text-slate-700">{activeMagazine.summary}</p>

              <div className="space-y-2">
                <p className="text-xs font-semibold text-slate-900">Poin Liputan Utama:</p>
                <ul className="space-y-1.5 text-xs text-slate-600 list-disc pl-4">
                  {activeMagazine.highlights.map((h, idx) => (
                    <li key={idx}>{h}</li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setActiveMagazine(null)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  Tutup
                </button>
                {onSearchInCatalog && (
                  <button
                    type="button"
                    onClick={() => {
                      const q = activeMagazine.catalogQuery;
                      setActiveMagazine(null);
                      onSearchInCatalog(q);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F2942] px-4 py-2 text-xs font-semibold text-white hover:bg-[#163A5C]"
                  >
                    <span>Cari &amp; Pinjam Majalah Cetak</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Trending Article Quick Modal */}
      {activeTrending && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl space-y-4">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-red-600 font-display text-sm font-bold text-white tabular-nums">
                  {activeTrending.rank}
                </span>
                <div>
                  <p className="text-xs font-medium text-red-600">
                    {activeTrending.edition} · {activeTrending.category}
                  </p>
                  <h3 className="mt-0.5 font-display text-base font-bold text-slate-900">
                    {activeTrending.title}
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveTrending(null)}
                aria-label="Tutup ringkasan"
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="text-sm leading-relaxed text-slate-700">{activeTrending.summary}</p>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setActiveTrending(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Tutup
              </button>
              {onSearchInCatalog && (
                <button
                  type="button"
                  onClick={() => {
                    setActiveTrending(null);
                    onSearchInCatalog('Jeep');
                  }}
                  className="rounded-xl bg-[#0F2942] px-4 py-2 text-xs font-semibold text-white hover:bg-[#163A5C]"
                >
                  Lihat Koleksi Otomotif
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
