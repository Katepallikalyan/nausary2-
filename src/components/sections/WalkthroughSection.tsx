import React, { Suspense, lazy } from 'react';
import { Compass } from 'lucide-react';

const GardenWalkthroughCanvas = lazy(() =>
  import('../three/GardenWalkthroughCanvas').then((m) => ({
    default: m.GardenWalkthroughCanvas,
  }))
);

export const WalkthroughSection: React.FC = () => {
  return (
    <section
      id="walkthrough"
      className="relative bg-forest-deep py-20 text-ivory sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-6 pb-10 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.18em] text-gold-champagne uppercase">
              <Compass className="h-3.5 w-3.5" aria-hidden="true" />
              Spatial 3D Study
            </p>
            <h2 className="font-display mt-3 text-4xl font-medium leading-[1.08] text-ivory sm:text-5xl">
              Step inside our courtyard &amp; terrace landscape study.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-ink-mist">
            Inspect spatial proportions, dappled pergola shadows, water reflection basins, and
            lighting atmosphere from morning mist to evening garden lanterns.
          </p>
        </div>

        <Suspense
          fallback={
            <div className="flex h-[480px] items-center justify-center rounded-2xl border border-gold-champagne/25 bg-forest-rich text-sm text-ink-mist">
              Preparing interactive 3D garden courtyard...
            </div>
          }
        >
          <GardenWalkthroughCanvas />
        </Suspense>
      </div>
    </section>
  );
};
