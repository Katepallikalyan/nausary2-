import React, { useMemo, useState } from 'react';
import {
  Box,
  Droplets,
  MessageCircle,
  Search,
  Shield,
  SlidersHorizontal,
  Sun,
  Wind,
  X,
} from 'lucide-react';
import { CATEGORY_CHAPTERS, PLANT_SPECIMENS } from '../../data/botanicalCatalog';
import { buildWhatsAppLink } from '../../config/businessConfig';
import type { PlantCategoryId, PlantSpecimen } from '../../types/botanical';
import { BotanicalPicture } from '../common/BotanicalPicture';

interface PlantCatalogueSectionProps {
  selectedCategory: PlantCategoryId | 'all';
  onSelectCategory: (category: PlantCategoryId | 'all') => void;
  onInspectPlant: (plant: PlantSpecimen, initial3D?: boolean) => void;
}

type SortOption = 'curated' | 'price-asc' | 'price-desc';

export const PlantCatalogueSection: React.FC<PlantCatalogueSectionProps> = ({
  selectedCategory,
  onSelectCategory,
  onInspectPlant,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [petSafeOnly, setPetSafeOnly] = useState(false);
  const [airPurifyingOnly, setAirPurifyingOnly] = useState(false);
  const [sunlightFilter, setSunlightFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<SortOption>('curated');

  const filteredPlants = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = PLANT_SPECIMENS.filter((plant) => {
      if (selectedCategory !== 'all' && plant.category !== selectedCategory) return false;
      if (petSafeOnly && !plant.petSafe) return false;
      if (airPurifyingOnly && !plant.airPurifying) return false;
      if (sunlightFilter !== 'all' && plant.sunlight !== sunlightFilter) return false;
      if (!q) return true;
      return (
        plant.name.toLowerCase().includes(q) ||
        plant.botanicalName.toLowerCase().includes(q) ||
        plant.shortNote.toLowerCase().includes(q) ||
        plant.potIncluded.toLowerCase().includes(q)
      );
    });

    if (sortBy === 'price-asc') return [...list].sort((a, b) => a.priceInr - b.priceInr);
    if (sortBy === 'price-desc') return [...list].sort((a, b) => b.priceInr - a.priceInr);
    return list;
  }, [selectedCategory, searchQuery, petSafeOnly, airPurifyingOnly, sunlightFilter, sortBy]);

  const resetFilters = () => {
    onSelectCategory('all');
    setSearchQuery('');
    setPetSafeOnly(false);
    setAirPurifyingOnly(false);
    setSunlightFilter('all');
    setSortBy('curated');
  };

  return (
    <section id="catalogue" className="bg-ivory py-20 text-ink-dark sm:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.18em] text-gold-deep uppercase">
              Interactive Specimen Catalogue
            </p>
            <h2 className="font-display mt-3 text-4xl font-medium leading-[1.08] sm:text-5xl">
              Explore live botanical inventory &amp; 360° study plates.
            </h2>
          </div>
          <p className="text-sm text-ink-muted tabular-nums">
            Showing <strong className="text-ink-dark">{filteredPlants.length}</strong> of{' '}
            {PLANT_SPECIMENS.length} curated specimens
          </p>
        </div>

        {/* Search & Filter Control Panel */}
        <div className="mt-10 rounded-2xl border border-ink-dark/12 bg-ivory-soft p-5 shadow-sm">
          {/* Category Pills */}
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter catalogue by category">
            <button
              type="button"
              onClick={() => onSelectCategory('all')}
              aria-pressed={selectedCategory === 'all'}
              className={`min-h-[40px] rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
                selectedCategory === 'all'
                  ? 'border-forest-deep bg-forest-deep text-ivory'
                  : 'border-ink-dark/15 bg-ivory text-ink-dark hover:border-forest-deep/45'
              }`}
            >
              All Collections
            </button>
            {CATEGORY_CHAPTERS.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectCategory(cat.id)}
                aria-pressed={selectedCategory === cat.id}
                className={`min-h-[40px] rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
                  selectedCategory === cat.id
                    ? 'border-forest-deep bg-forest-deep text-ivory'
                    : 'border-ink-dark/15 bg-ivory text-ink-dark hover:border-forest-deep/45'
                }`}
              >
                {cat.title}
              </button>
            ))}
          </div>

          {/* Search + Trait Toggles + Sunlight + Sort */}
          <div className="mt-4 grid gap-3 border-t border-ink-dark/10 pt-4 md:grid-cols-12 md:items-center">
            <div className="relative md:col-span-5">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
                aria-hidden="true"
              />
              <label htmlFor="plant-search" className="sr-only">
                Search botanical catalogue
              </label>
              <input
                id="plant-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Monstera, Bonsai, Tulsi, terracotta..."
                className="min-h-[44px] w-full rounded-full border border-ink-dark/20 bg-white pl-10 pr-4 text-sm text-ink-dark placeholder:text-ink-muted/70 focus:border-forest-deep focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 md:col-span-7 md:justify-end">
              <button
                type="button"
                onClick={() => setPetSafeOnly((p) => !p)}
                aria-pressed={petSafeOnly}
                className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-3.5 text-xs font-medium transition ${
                  petSafeOnly
                    ? 'border-forest-deep bg-forest-deep text-ivory'
                    : 'border-ink-dark/20 bg-white text-ink-dark hover:border-forest-deep'
                }`}
              >
                <Shield className="h-3.5 w-3.5 text-gold-deep" aria-hidden="true" />
                Pet-Safe
              </button>

              <button
                type="button"
                onClick={() => setAirPurifyingOnly((a) => !a)}
                aria-pressed={airPurifyingOnly}
                className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-3.5 text-xs font-medium transition ${
                  airPurifyingOnly
                    ? 'border-forest-deep bg-forest-deep text-ivory'
                    : 'border-ink-dark/20 bg-white text-ink-dark hover:border-forest-deep'
                }`}
              >
                <Wind className="h-3.5 w-3.5 text-gold-deep" aria-hidden="true" />
                Air-Purifying
              </button>

              <div className="flex items-center gap-1.5">
                <label htmlFor="sunlight-select" className="sr-only">
                  Filter by sunlight requirement
                </label>
                <select
                  id="sunlight-select"
                  value={sunlightFilter}
                  onChange={(e) => setSunlightFilter(e.target.value)}
                  className="min-h-[40px] rounded-full border border-ink-dark/20 bg-white px-3.5 text-xs font-medium text-ink-dark focus:border-forest-deep focus:outline-none"
                >
                  <option value="all">Any Light Level</option>
                  <option value="Bright Indirect Light">Bright Indirect</option>
                  <option value="Filtered Canopy Shade">Filtered Shade</option>
                  <option value="Full Morning Sun">Morning Sun</option>
                  <option value="Direct Sun (6+ hrs)">Full Sun (6+ hrs)</option>
                </select>
              </div>

              <div className="flex items-center gap-1.5">
                <SlidersHorizontal className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
                <label htmlFor="sort-select" className="sr-only">
                  Sort specimens
                </label>
                <select
                  id="sort-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="min-h-[40px] rounded-full border border-ink-dark/20 bg-white px-3.5 text-xs font-medium text-ink-dark focus:border-forest-deep focus:outline-none"
                >
                  <option value="curated">Curated Order</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Empty State */}
        {filteredPlants.length === 0 ? (
          <div className="mt-12 rounded-2xl border border-ink-dark/15 bg-beige-warm/50 px-6 py-16 text-center">
            <p className="font-display text-3xl text-ink-dark">
              No specimens match that exact light &amp; trait combination.
            </p>
            <p className="mt-2 text-sm text-ink-muted">
              Clear active filters to browse all curated indoor, outdoor, bonsai, fruit &amp; stone
              vessels.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-forest-deep px-6 text-sm font-medium text-ivory"
            >
              <X className="h-4 w-4" aria-hidden="true" />
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {filteredPlants.map((plant, idx) => {
              const waHref = buildWhatsAppLink(
                `Hello Aranya Atelier, I would like to enquire about "${plant.name}" (${plant.botanicalName}, ${plant.potIncluded}) listed at ₹${plant.priceInr.toLocaleString('en-IN')}.`
              );

              return (
                <article
                  key={plant.id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-ink-dark/12 bg-ivory-soft transition-shadow duration-300 hover:shadow-xl"
                >
                  {/* Visual Plate + 360 Quick Trigger */}
                  <div className="relative aspect-[4/5] w-full overflow-hidden bg-beige-warm">
                    <BotanicalPicture
                      basePath={plant.imageBase}
                      alt={plant.alt}
                      width={900}
                      height={1125}
                      priority={idx < 9}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                    />

                    {plant.badge && (
                      <span className="absolute left-4 top-4 rounded-full bg-forest-deep/90 px-3 py-1 text-[11px] font-medium tracking-wide text-gold-bright backdrop-blur-sm">
                        {plant.badge}
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() => onInspectPlant(plant, true)}
                      aria-label={`Open 360° 3D view for ${plant.name}`}
                      className="absolute bottom-4 right-4 inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-gold-champagne/40 bg-forest-deep/90 px-3.5 py-1.5 text-xs font-medium text-ivory backdrop-blur-md transition hover:border-gold-bright hover:bg-forest-moss"
                    >
                      <Box className="h-3.5 w-3.5 text-gold-champagne" aria-hidden="true" />
                      360° 3D View
                    </button>
                  </div>

                  {/* Card Body */}
                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="font-display text-sm italic text-ink-muted">
                          {plant.botanicalName}
                        </p>
                        <h3 className="font-display mt-0.5 text-2xl font-medium text-ink-dark">
                          {plant.name}
                        </h3>
                      </div>
                      <p className="font-display shrink-0 text-xl font-semibold text-forest-deep tabular-nums">
                        ₹{plant.priceInr.toLocaleString('en-IN')}
                      </p>
                    </div>

                    <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                      {plant.shortNote}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-2 text-xs text-ink-dark">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-beige-warm px-3 py-1">
                        <Sun className="h-3.5 w-3.5 text-gold-deep" aria-hidden="true" />
                        {plant.sunlight}
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-beige-warm px-3 py-1">
                        <Droplets className="h-3.5 w-3.5 text-forest-sage" aria-hidden="true" />
                        {plant.watering}
                      </span>
                    </div>

                    <p className="mt-3 text-xs text-ink-muted">
                      Includes: <span className="font-medium text-ink-dark">{plant.potIncluded}</span>
                    </p>

                    <div className="mt-6 flex items-center gap-2.5 border-t border-ink-dark/10 pt-5">
                      <button
                        type="button"
                        onClick={() => onInspectPlant(plant, false)}
                        className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-full border border-forest-deep px-4 text-xs font-semibold text-forest-deep transition hover:bg-forest-deep hover:text-ivory"
                      >
                        Care &amp; Specs
                      </button>

                      <a
                        href={waHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Enquire on WhatsApp about ${plant.name}`}
                        className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full bg-forest-deep px-4 text-xs font-semibold text-ivory transition hover:bg-forest-moss"
                      >
                        <MessageCircle className="h-3.5 w-3.5 text-gold-champagne" aria-hidden="true" />
                        Enquire
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
