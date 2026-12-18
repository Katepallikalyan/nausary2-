import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Expand, Layers, X } from 'lucide-react';
import { GALLERY_TRANSFORMATIONS } from '../../data/landscapingData';
import type { GalleryTransformation } from '../../types/botanical';
import { BeforeAfterSlider } from '../common/BeforeAfterSlider';
import { BotanicalPicture } from '../common/BotanicalPicture';

export const GallerySection: React.FC = () => {
  const [activeCompareIdx, setActiveCompareIdx] = useState(0);
  const [lightboxItem, setLightboxItem] = useState<GalleryTransformation | null>(null);
  const [lightboxShowBefore, setLightboxShowBefore] = useState(false);

  const comparisons = GALLERY_TRANSFORMATIONS.filter((g) => Boolean(g.beforeImageBase));
  const activeComparison = comparisons[activeCompareIdx] ?? comparisons[0];

  useEffect(() => {
    if (!lightboxItem) return;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxItem(null);
      } else if (e.key === 'ArrowRight') {
        const idx = GALLERY_TRANSFORMATIONS.findIndex((g) => g.id === lightboxItem.id);
        const next = GALLERY_TRANSFORMATIONS[(idx + 1) % GALLERY_TRANSFORMATIONS.length];
        setLightboxItem(next);
        setLightboxShowBefore(false);
      } else if (e.key === 'ArrowLeft') {
        const idx = GALLERY_TRANSFORMATIONS.findIndex((g) => g.id === lightboxItem.id);
        const prev =
          GALLERY_TRANSFORMATIONS[
            (idx - 1 + GALLERY_TRANSFORMATIONS.length) % GALLERY_TRANSFORMATIONS.length
          ];
        setLightboxItem(prev);
        setLightboxShowBefore(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [lightboxItem]);

  const stepLightbox = (dir: -1 | 1) => {
    if (!lightboxItem) return;
    const idx = GALLERY_TRANSFORMATIONS.findIndex((g) => g.id === lightboxItem.id);
    const target =
      GALLERY_TRANSFORMATIONS[
        (idx + dir + GALLERY_TRANSFORMATIONS.length) % GALLERY_TRANSFORMATIONS.length
      ];
    setLightboxItem(target);
    setLightboxShowBefore(false);
  };

  return (
    <section id="gallery" className="bg-ivory py-20 text-ink-dark sm:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* Before & After Comparison Feature */}
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold tracking-[0.18em] text-gold-deep uppercase">
              Architectural Transformations
            </p>
            <h2 className="font-display mt-3 text-4xl font-medium leading-[1.08] sm:text-5xl">
              Drag to witness raw concrete become living refuge.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-ink-muted sm:text-base">
              Toggle between sample residential transformation studies and inspect how structural
              pergolas, travertine troughs, and mature canopies transform underutilized rooftops and
              courtyards.
            </p>

            <div className="mt-6 flex flex-wrap gap-2">
              {comparisons.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveCompareIdx(idx)}
                  aria-pressed={idx === activeCompareIdx}
                  className={`min-h-[40px] rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
                    idx === activeCompareIdx
                      ? 'border-forest-deep bg-forest-deep text-ivory'
                      : 'border-ink-dark/20 bg-ivory-soft text-ink-dark hover:border-forest-deep'
                  }`}
                >
                  {item.title}
                </button>
              ))}
            </div>

            <div className="mt-6 rounded-xl border border-ink-dark/12 bg-beige-warm/60 p-4 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 font-semibold text-ink-dark">
                <span>{activeComparison.scope}</span>
                <span className="tabular-nums text-gold-deep">
                  {activeComparison.areaSqFt} · {activeComparison.duration}
                </span>
              </div>
              <p className="mt-2 leading-relaxed text-ink-muted">
                {activeComparison.description}
              </p>
            </div>
          </div>

          <div className="lg:col-span-7">
            <BeforeAfterSlider
              beforeBase={activeComparison.beforeImageBase!}
              beforeAlt={activeComparison.beforeAlt!}
              afterBase={activeComparison.afterImageBase}
              afterAlt={activeComparison.afterAlt}
            />
          </div>
        </div>

        {/* Full-Screen Garden Gallery Grid */}
        <div className="mt-20 border-t border-ink-dark/12 pt-14">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold tracking-[0.18em] text-gold-deep uppercase">
                Full-Screen Portfolio Gallery
              </p>
              <h3 className="font-display mt-2 text-3xl font-medium sm:text-4xl">
                Completed Spatial &amp; Botanical Case Studies (Sample Visualizations)
              </h3>
            </div>
            <p className="text-xs text-ink-muted">
              Click any photograph to open high-resolution full-screen gallery view
            </p>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {GALLERY_TRANSFORMATIONS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setLightboxItem(item);
                  setLightboxShowBefore(false);
                }}
                className="group relative flex flex-col overflow-hidden rounded-2xl border border-ink-dark/12 bg-ivory-soft text-left transition hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-forest-deep">
                  <BotanicalPicture
                    basePath={item.afterImageBase}
                    alt={item.afterAlt}
                    width={1440}
                    height={900}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <span className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-forest-deep/85 text-gold-bright backdrop-blur-sm transition group-hover:bg-gold-champagne group-hover:text-forest-deep">
                    <Expand className="h-4 w-4" aria-hidden="true" />
                  </span>
                </div>
                <div className="p-4">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-gold-deep">
                    {item.scope}
                  </span>
                  <h4 className="font-display mt-1 text-xl font-medium text-ink-dark">
                    {item.title}
                  </h4>
                  <p className="mt-1 text-xs text-ink-muted tabular-nums">
                    {item.areaSqFt} · {item.duration}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Full-Screen Garden Image Gallery Lightbox */}
      {lightboxItem && (
        <div
          className="fixed inset-0 z-50 flex flex-col justify-between bg-forest-deep/95 p-4 text-ivory backdrop-blur-xl sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={`Full screen view of ${lightboxItem.title}`}
        >
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gold-champagne">
                {lightboxItem.scope} · {lightboxItem.location}
              </p>
              <h3 className="font-display text-2xl font-medium sm:text-3xl">
                {lightboxItem.title}
              </h3>
            </div>

            <div className="flex items-center gap-2">
              {lightboxItem.beforeImageBase && (
                <button
                  type="button"
                  onClick={() => setLightboxShowBefore((b) => !b)}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-gold-champagne/40 bg-forest-rich px-4 text-xs font-semibold text-ivory hover:border-gold-bright"
                >
                  <Layers className="h-3.5 w-3.5 text-gold-champagne" aria-hidden="true" />
                  {lightboxShowBefore ? 'Show Completed Garden' : 'Show Before Site'}
                </button>
              )}

              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                aria-label="Close full screen gallery"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-gold-champagne/40 bg-forest-rich text-ivory hover:bg-gold-champagne hover:text-forest-deep"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div className="relative my-4 flex flex-1 items-center justify-center overflow-hidden">
            <button
              type="button"
              onClick={() => stepLightbox(-1)}
              aria-label="Previous gallery project"
              className="absolute left-2 z-10 inline-flex h-12 w-12 items-center justify-center rounded-full border border-gold-champagne/40 bg-forest-deep/80 text-ivory backdrop-blur-md transition hover:bg-gold-champagne hover:text-forest-deep sm:left-4"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>

            <div className="relative max-h-[68dvh] w-full max-w-5xl overflow-hidden rounded-2xl border border-gold-champagne/25 shadow-2xl">
              <BotanicalPicture
                key={`${lightboxItem.id}-${lightboxShowBefore}`}
                basePath={
                  lightboxShowBefore && lightboxItem.beforeImageBase
                    ? lightboxItem.beforeImageBase
                    : lightboxItem.afterImageBase
                }
                alt={
                  lightboxShowBefore && lightboxItem.beforeAlt
                    ? lightboxItem.beforeAlt
                    : lightboxItem.afterAlt
                }
                width={1440}
                height={900}
                className="max-h-[68dvh] w-full object-contain bg-forest-deep"
              />
            </div>

            <button
              type="button"
              onClick={() => stepLightbox(1)}
              aria-label="Next gallery project"
              className="absolute right-2 z-10 inline-flex h-12 w-12 items-center justify-center rounded-full border border-gold-champagne/40 bg-forest-deep/80 text-ivory backdrop-blur-md transition hover:bg-gold-champagne hover:text-forest-deep sm:right-4"
            >
              <ChevronRight className="h-6 w-6" />
            </button>
          </div>

          <div className="mx-auto flex w-full max-w-5xl flex-col justify-between gap-4 border-t border-gold-champagne/20 pt-4 sm:flex-row sm:items-center">
            <p className="max-w-2xl text-xs leading-relaxed text-ink-mist sm:text-sm">
              {lightboxItem.description}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {lightboxItem.keySpecies.map((sp) => (
                <span
                  key={sp}
                  className="rounded-full border border-gold-champagne/30 bg-forest-rich px-3 py-1 text-[11px] text-gold-bright"
                >
                  {sp}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
