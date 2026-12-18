import React, { useState } from 'react';
import { ArrowRight, Check, Clock, Layers } from 'lucide-react';
import { LANDSCAPING_SERVICES } from '../../data/landscapingData';
import { BotanicalPicture } from '../common/BotanicalPicture';

interface LandscapingSectionProps {
  onSelectServiceForQuote: (serviceTitle: string) => void;
}

export const LandscapingSection: React.FC<LandscapingSectionProps> = ({
  onSelectServiceForQuote,
}) => {
  const [activeIdx, setActiveIdx] = useState(0);
  const service = LANDSCAPING_SERVICES[activeIdx];

  const handleRequestQuote = (serviceTitle: string) => {
    onSelectServiceForQuote(serviceTitle);
    const el = document.getElementById('quote-request');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section
      id="landscaping"
      className="bg-beige-warm py-20 text-ink-dark sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-6 border-b border-ink-dark/15 pb-8 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.18em] text-gold-deep uppercase">
              Landscape Architecture &amp; Turnkey Execution
            </p>
            <h2 className="font-display mt-3 text-4xl font-medium leading-[1.08] sm:text-5xl">
              From structural waterproofing to mature courtyard canopies.
            </h2>
          </div>

          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Landscaping disciplines">
            {LANDSCAPING_SERVICES.map((svc, idx) => (
              <button
                key={svc.id}
                type="button"
                role="tab"
                aria-selected={idx === activeIdx}
                onClick={() => setActiveIdx(idx)}
                className={`min-h-[42px] rounded-full border px-4 py-2 text-xs font-semibold transition ${
                  idx === activeIdx
                    ? 'border-forest-deep bg-forest-deep text-ivory'
                    : 'border-ink-dark/20 bg-ivory text-ink-dark hover:border-forest-deep'
                }`}
              >
                {svc.category}
              </button>
            ))}
          </div>
        </div>

        {/* Active Landscaping Discipline Showcase */}
        <div className="mt-10 grid items-center gap-10 lg:grid-cols-12" role="tabpanel">
          <div className="lg:col-span-7">
            <div className="relative aspect-[3/2] overflow-hidden rounded-2xl border border-ink-dark/15 bg-forest-deep shadow-xl">
              <BotanicalPicture
                key={service.id}
                basePath={service.imageBase}
                alt={service.imageAlt}
                width={1200}
                height={800}
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="inline-flex items-center gap-2 rounded-full bg-ivory px-3.5 py-1.5 text-xs font-medium text-ink-dark">
              <Clock className="h-3.5 w-3.5 text-gold-deep" aria-hidden="true" />
              <span>{service.timeline}</span>
            </div>

            <h3 className="font-display mt-4 text-3xl font-medium leading-tight text-ink-dark sm:text-4xl">
              {service.title}
            </h3>

            <p className="mt-4 text-sm leading-relaxed text-ink-muted sm:text-base">
              {service.subtitle}
            </p>

            <div className="mt-5 flex items-center gap-2 text-xs font-medium text-ink-dark">
              <Layers className="h-4 w-4 text-gold-deep" aria-hidden="true" />
              <span>Designed for: {service.idealFor}</span>
            </div>

            <ul className="mt-6 space-y-3 border-t border-ink-dark/12 pt-5">
              {service.deliverables.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-ink-dark">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-forest-sage" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => handleRequestQuote(service.category)}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-forest-deep px-6 py-3 text-sm font-semibold text-ivory transition hover:bg-forest-moss"
              >
                Request Site Quotation
                <ArrowRight className="h-4 w-4 text-gold-champagne" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
