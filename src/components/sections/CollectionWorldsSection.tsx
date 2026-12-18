import React, { useState } from 'react';
import { ArrowUpRight, Compass, Sparkles } from 'lucide-react';
import { CATEGORY_CHAPTERS } from '../../data/botanicalCatalog';
import type { PlantCategoryId } from '../../types/botanical';
import { BotanicalPicture } from '../common/BotanicalPicture';

interface CollectionWorldsSectionProps {
  onExploreCategory: (category: PlantCategoryId) => void;
}

export const CollectionWorldsSection: React.FC<CollectionWorldsSectionProps> = ({
  onExploreCategory,
}) => {
  const [activeId, setActiveId] = useState<PlantCategoryId>('indoor');
  const activeChapter =
    CATEGORY_CHAPTERS.find((c) => c.id === activeId) ?? CATEGORY_CHAPTERS[0];

  const handleBrowseCatalogue = (categoryId: PlantCategoryId) => {
    onExploreCategory(categoryId);
    const el = document.getElementById('catalogue');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section
      id="collections"
      className="relative bg-beige-warm py-20 text-ink-dark sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-6 border-b border-ink-dark/15 pb-8 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.18em] text-gold-deep uppercase">
              Curated Departments
            </p>
            <h2 className="font-display mt-3 text-4xl font-medium leading-[1.08] sm:text-5xl">
              Seven botanical disciplines under one roof.
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-ink-muted">
            Select any department to inspect its greenhouse cultivation profile or jump directly
            into matching live inventory.
          </p>
        </div>

        {/* Interactive Architectural Index + Feature Plate */}
        <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:items-start">
          {/* Chapter Selector List */}
          <div
            className="flex flex-col divide-y divide-ink-dark/12 border-y border-ink-dark/12 lg:col-span-5"
            role="tablist"
            aria-label="Nursery plant collections"
          >
            {CATEGORY_CHAPTERS.map((chapter, index) => {
              const selected = chapter.id === activeId;
              return (
                <button
                  key={chapter.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveId(chapter.id)}
                  className={`group flex min-h-[60px] w-full items-center justify-between gap-4 px-3 py-4 text-left transition-colors ${
                    selected
                      ? 'bg-forest-deep text-ivory'
                      : 'hover:bg-beige-stone/70 text-ink-dark'
                  }`}
                >
                  <div className="flex items-baseline gap-4">
                    <span
                      className={`tabular-nums text-xs font-semibold ${
                        selected ? 'text-gold-bright' : 'text-gold-deep'
                      }`}
                    >
                      0{index + 1}
                    </span>
                    <div>
                      <span className="font-display block text-xl font-medium sm:text-2xl">
                        {chapter.title}
                      </span>
                      <span
                        className={`block text-xs italic ${
                          selected ? 'text-ink-mist' : 'text-ink-muted'
                        }`}
                      >
                        {chapter.latinSubtitle} · {chapter.featuredCountLabel}
                      </span>
                    </div>
                  </div>
                  <ArrowUpRight
                    className={`h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${
                      selected ? 'text-gold-bright' : 'text-ink-muted'
                    }`}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>

          {/* Active Chapter Architectural Folio View */}
          <div
            className="overflow-hidden rounded-2xl border border-ink-dark/15 bg-ivory shadow-xl lg:col-span-7"
            role="tabpanel"
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-forest-rich">
              <BotanicalPicture
                key={activeChapter.id}
                basePath={activeChapter.heroImageBase}
                alt={activeChapter.heroAlt}
                width={1200}
                height={900}
                className="h-full w-full object-cover transition-transform duration-700"
              />
              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-3 rounded-xl border border-gold-champagne/30 bg-forest-deep/85 px-4 py-3 text-xs text-ivory backdrop-blur-md">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 shrink-0 text-gold-champagne" aria-hidden="true" />
                  <span>{activeChapter.environmentNote}</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col justify-between gap-6 p-6 sm:flex-row sm:items-end sm:p-8">
              <div className="max-w-lg">
                <p className="font-display text-sm italic text-gold-deep">
                  {activeChapter.latinSubtitle}
                </p>
                <h3 className="font-display mt-1 text-3xl font-medium text-ink-dark">
                  {activeChapter.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                  {activeChapter.summary}
                </p>
              </div>

              <button
                type="button"
                onClick={() => handleBrowseCatalogue(activeChapter.id)}
                className="inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 rounded-full bg-forest-deep px-6 py-2.5 text-sm font-semibold text-ivory transition hover:bg-forest-moss"
              >
                <Compass className="h-4 w-4 text-gold-champagne" aria-hidden="true" />
                Filter Catalogue
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
