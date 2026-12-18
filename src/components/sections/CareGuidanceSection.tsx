import React, { useState } from 'react';
import { Check, Droplets, Layers, Sprout, Sun } from 'lucide-react';
import { CARE_SANCTUARY_GUIDES } from '../../data/landscapingData';

const CARE_ICONS: Record<string, React.ReactNode> = {
  light: <Sun className="h-5 w-5" aria-hidden="true" />,
  watering: <Droplets className="h-5 w-5" aria-hidden="true" />,
  substrate: <Layers className="h-5 w-5" aria-hidden="true" />,
  acclimatization: <Sprout className="h-5 w-5" aria-hidden="true" />,
};

export const CareGuidanceSection: React.FC = () => {
  const [selectedId, setSelectedId] = useState(CARE_SANCTUARY_GUIDES[0].id);
  const active =
    CARE_SANCTUARY_GUIDES.find((g) => g.id === selectedId) ?? CARE_SANCTUARY_GUIDES[0];

  return (
    <section
      id="care"
      className="bg-forest-deep py-20 text-ivory sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold tracking-[0.18em] text-gold-champagne uppercase">
              Botanical Care Guidance
            </p>
            <h2 className="font-display mt-3 text-4xl font-medium leading-[1.08] sm:text-5xl">
              Four horticultural disciplines that keep interiors thriving.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-ink-mist sm:text-base">
              Healthy plants rarely need complicated formulas—they require light calibrated to their
              foliage structure, oxygenated soil matrices, and seasonal hydration timing.
            </p>

            <div className="mt-8 flex flex-col gap-2.5" role="tablist" aria-label="Plant care guides">
              {CARE_SANCTUARY_GUIDES.map((guide) => {
                const isSelected = guide.id === selectedId;
                return (
                  <button
                    key={guide.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setSelectedId(guide.id)}
                    className={`flex min-h-[56px] items-center justify-between rounded-xl border px-4 py-3 text-left transition ${
                      isSelected
                        ? 'border-gold-champagne bg-forest-rich text-ivory shadow-lg'
                        : 'border-gold-champagne/15 bg-forest-deep/60 text-ink-mist hover:border-gold-champagne/45 hover:text-ivory'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className={isSelected ? 'text-gold-champagne' : 'text-ink-mist'}>
                        {CARE_ICONS[guide.id]}
                      </span>
                      <span className="font-medium text-sm sm:text-base">{guide.title}</span>
                    </div>
                    <span className="text-xs text-gold-bright hidden sm:inline">
                      {guide.metric}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div
            className="rounded-2xl border border-gold-champagne/25 bg-forest-rich p-6 sm:p-10 lg:col-span-7"
            role="tabpanel"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gold-champagne/20 pb-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gold-champagne">
                  Atelier Protocol · {active.metric}
                </p>
                <h3 className="font-display mt-1 text-3xl font-medium text-ivory sm:text-4xl">
                  {active.title}
                </h3>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-full border border-gold-champagne/35 bg-forest-deep text-gold-champagne">
                {CARE_ICONS[active.id]}
              </div>
            </div>

            <p className="mt-6 text-base leading-relaxed text-ink-light/90">{active.summary}</p>

            <ul className="mt-7 space-y-4">
              {active.guidelines.map((rule) => (
                <li
                  key={rule}
                  className="flex items-start gap-3 rounded-xl border border-gold-champagne/15 bg-forest-deep/50 p-4 text-sm leading-relaxed text-ivory"
                >
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-gold-champagne" aria-hidden="true" />
                  <span>{rule}</span>
                </li>
              ))}
            </ul>

            <div className="mt-7 rounded-xl border border-gold-champagne/30 bg-gold-champagne/10 p-4 text-xs leading-relaxed text-gold-bright sm:text-sm">
              <strong>Seasonal Nursery Note:</strong> {active.seasonTip}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
