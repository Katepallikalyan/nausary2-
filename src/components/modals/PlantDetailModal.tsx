import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import {
  Box,
  Check,
  Droplets,
  Image as ImageIcon,
  MessageCircle,
  Phone,
  Shield,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import type { PlantSpecimen } from '../../types/botanical';
import { BUSINESS_CONFIG, buildWhatsAppLink } from '../../config/businessConfig';
import { BotanicalPicture } from '../common/BotanicalPicture';

const Specimen360Viewer = lazy(() =>
  import('../three/Specimen360Viewer').then((m) => ({ default: m.Specimen360Viewer }))
);

interface PlantDetailModalProps {
  plant: PlantSpecimen | null;
  initial3D?: boolean;
  onClose: () => void;
}

export const PlantDetailModal: React.FC<PlantDetailModalProps> = ({
  plant,
  initial3D = false,
  onClose,
}) => {
  const [viewMode, setViewMode] = useState<'plate' | '3d'>(initial3D ? '3d' : 'plate');
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setViewMode(initial3D ? '3d' : 'plate');
  }, [plant, initial3D]);

  useEffect(() => {
    if (!plant) return;
    const prevFocus = document.activeElement as HTMLElement | null;
    closeBtnRef.current?.focus();
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
      prevFocus?.focus();
    };
  }, [plant, onClose]);

  if (!plant) return null;

  const waUrl = buildWhatsAppLink(
    `Hello ${BUSINESS_CONFIG.brandName}, I am interested in "${plant.name}" (${plant.botanicalName}) with ${plant.potIncluded} (₹${plant.priceInr.toLocaleString('en-IN')}). Please share delivery availability.`
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-forest-deep/85 p-4 backdrop-blur-md sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="plant-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="atelier-scroll relative grid max-h-[92dvh] w-full max-w-5xl overflow-y-auto rounded-2xl border border-gold-champagne/30 bg-ivory text-ink-dark shadow-2xl lg:grid-cols-12">
        <button
          ref={closeBtnRef}
          type="button"
          onClick={onClose}
          aria-label="Close specimen detail modal"
          className="absolute right-4 top-4 z-20 inline-flex h-11 w-11 items-center justify-center rounded-full border border-ink-dark/15 bg-ivory/95 text-ink-dark shadow transition hover:bg-forest-deep hover:text-ivory"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Left Stage: Toggle Studio Plate vs Live 360° 3D */}
        <div className="flex flex-col bg-forest-deep p-5 text-ivory lg:col-span-6">
          <div className="mb-4 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setViewMode('plate')}
              aria-pressed={viewMode === 'plate'}
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-4 text-xs font-semibold transition ${
                viewMode === 'plate'
                  ? 'bg-gold-champagne text-forest-deep'
                  : 'border border-gold-champagne/30 text-ivory hover:border-gold-bright'
              }`}
            >
              <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
              Studio Plate
            </button>
            <button
              type="button"
              onClick={() => setViewMode('3d')}
              aria-pressed={viewMode === '3d'}
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-4 text-xs font-semibold transition ${
                viewMode === '3d'
                  ? 'bg-gold-champagne text-forest-deep'
                  : 'border border-gold-champagne/30 text-ivory hover:border-gold-bright'
              }`}
            >
              <Box className="h-3.5 w-3.5" aria-hidden="true" />
              Interactive 360° 3D
            </button>
          </div>

          <div className="relative flex-1 overflow-hidden rounded-xl min-h-[360px]">
            {viewMode === 'plate' ? (
              <BotanicalPicture
                basePath={plant.imageBase}
                alt={plant.alt}
                width={900}
                height={1125}
                className="h-full w-full rounded-xl object-cover"
              />
            ) : (
              <Suspense
                fallback={
                  <div className="flex h-full min-h-[360px] items-center justify-center rounded-xl border border-gold-champagne/25 bg-forest-rich text-sm text-ink-mist">
                    Loading interactive 3D botanical geometry...
                  </div>
                }
              >
                <Specimen360Viewer plant={plant} />
              </Suspense>
            )}
          </div>
        </div>

        {/* Right Stage: Botanical Telemetry & Care Dossier */}
        <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-6">
          <div>
            <p className="font-display text-base italic text-gold-deep">{plant.botanicalName}</p>
            <h2 id="plant-modal-title" className="font-display mt-1 text-3xl font-semibold text-ink-dark sm:text-4xl">
              {plant.name}
            </h2>

            <div className="mt-4 flex flex-wrap items-baseline gap-4 border-b border-ink-dark/12 pb-5">
              <span className="font-display text-3xl font-semibold text-forest-deep tabular-nums">
                ₹{plant.priceInr.toLocaleString('en-IN')}
              </span>
              <span className="text-xs text-ink-muted">
                Potted in <strong className="text-ink-dark">{plant.potIncluded}</strong> ·{' '}
                {plant.heightRange}
              </span>
            </div>

            <p className="mt-5 text-sm leading-relaxed text-ink-muted">{plant.shortNote}</p>

            {/* Primary Requirements Grid */}
            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-beige-warm/70 p-3.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-ink-dark">
                  <Sun className="h-4 w-4 text-gold-deep" aria-hidden="true" />
                  Light Profile
                </div>
                <p className="mt-1 text-xs text-ink-muted">{plant.sunlight}</p>
              </div>
              <div className="rounded-xl bg-beige-warm/70 p-3.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-ink-dark">
                  <Droplets className="h-4 w-4 text-forest-sage" aria-hidden="true" />
                  Watering Cadence
                </div>
                <p className="mt-1 text-xs text-ink-muted">{plant.watering}</p>
              </div>
              <div className="rounded-xl bg-beige-warm/70 p-3.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-ink-dark">
                  <Sparkles className="h-4 w-4 text-gold-deep" aria-hidden="true" />
                  Ambient Humidity
                </div>
                <p className="mt-1 text-xs text-ink-muted">{plant.humidity}</p>
              </div>
              <div className="rounded-xl bg-beige-warm/70 p-3.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-ink-dark">
                  <Shield className="h-4 w-4 text-forest-sage" aria-hidden="true" />
                  Household Trait
                </div>
                <p className="mt-1 text-xs text-ink-muted">
                  {plant.petSafe ? 'Pet-friendly foliage' : 'Keep away from nibbling pets'}
                </p>
              </div>
            </div>

            {/* Detailed Horticultural Instructions */}
            <div className="mt-6 space-y-3 rounded-xl border border-ink-dark/12 bg-ivory-soft p-4 text-xs leading-relaxed">
              <p className="font-semibold uppercase tracking-wider text-forest-deep">
                Horticulturalist Care Protocol
              </p>
              <p className="text-ink-muted">
                <strong className="text-ink-dark">Substrate:</strong> {plant.careGuide.soil}
              </p>
              <p className="text-ink-muted">
                <strong className="text-ink-dark">Nutrition:</strong> {plant.careGuide.fertilizer}
              </p>
              <p className="text-ink-muted">
                <strong className="text-ink-dark">Placement:</strong> {plant.careGuide.acclimatization}
              </p>
              <p className="text-ink-muted">
                <strong className="text-ink-dark">Diagnostic cue:</strong> {plant.careGuide.warningSign}
              </p>
            </div>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-ink-dark/12 pt-5">
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-full bg-forest-deep px-6 py-3 text-sm font-semibold text-ivory transition hover:bg-forest-moss"
            >
              <MessageCircle className="h-4 w-4 text-gold-champagne" aria-hidden="true" />
              Enquire on WhatsApp
            </a>
            <a
              href={BUSINESS_CONFIG.phoneHref}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-ink-dark/25 px-5 py-3 text-sm font-medium text-ink-dark transition hover:border-forest-deep"
            >
              <Phone className="h-4 w-4 text-gold-deep" aria-hidden="true" />
              Call Nursery
            </a>
            <p className="flex w-full items-center gap-1.5 text-[11px] text-ink-muted">
              <Check className="h-3.5 w-3.5 text-forest-sage" aria-hidden="true" />
              Includes white-glove placement care card &amp; 14-day shade hardening guarantee.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
