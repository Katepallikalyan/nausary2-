import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Droplets, ShieldCheck, Sprout } from 'lucide-react';
import { BUSINESS_CONFIG } from '../../config/businessConfig';
import { BotanicalPicture } from '../common/BotanicalPicture';
import { useReducedMotion } from '../../hooks/useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

export const AboutSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (prefersReduced || !sectionRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.about-animate',
        { y: 18 },
        {
          y: 0,
          duration: 0.7,
          stagger: 0.1,
          ease: 'power2.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 85%',
            once: true,
          },
        }
      );
    }, sectionRef);
    return () => ctx.revert();
  }, [prefersReduced]);

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative overflow-hidden bg-ivory py-20 text-ink-dark sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Asymmetrical Overlapping Editorial Photography Plates */}
          <div className="about-animate relative lg:col-span-6">
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-ink-dark/10 bg-beige-warm shadow-xl">
              <BotanicalPicture
                basePath="/images/categories/indoor"
                alt="Curated indoor specimen plants acclimatized inside the Aranya Atelier limestone greenhouse"
                width={1200}
                height={900}
                priority
                className="h-full w-full object-cover"
              />
            </div>

            <div className="mt-4 overflow-hidden rounded-xl border-4 border-ivory bg-forest-deep shadow-2xl sm:absolute sm:-bottom-8 sm:right-6 sm:mt-0 sm:w-56">
              <div className="aspect-[4/5]">
                <BotanicalPicture
                  basePath="/images/plants/ficus-bonsai"
                  alt="Aged twenty-two-year-old Ficus bonsai specimen in stoneware tray"
                  width={900}
                  height={1125}
                  priority
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* Editorial Nursery Story */}
          <div className="about-animate lg:col-span-6">
            <p className="text-xs font-semibold tracking-[0.18em] text-gold-deep uppercase">
              The Nursery Heritage
            </p>
            <h2 className="font-display mt-3 text-4xl font-medium leading-[1.08] text-ink-dark sm:text-5xl">
              Grown slowly under filtered light, hardened for life inside your home.
            </h2>
            <p className="mt-6 text-base leading-relaxed text-ink-muted">
              Most retail nursery plants are rushed from open field sunlight straight into shaded
              living rooms, triggering leaf drop within weeks. Across our{' '}
              {BUSINESS_CONFIG.estateAcres} conservatory in {BUSINESS_CONFIG.address.locality},
              every indoor cultivar completes a staged shade-house transition inside breathable
              mineral substrates before dispatch.
            </p>
            <p className="mt-4 text-base leading-relaxed text-ink-muted">
              From hand-thrown Jaipur terracotta and carved travertine vessels to structural garden
              architecture, our horticulturists and landscape designers treat botany as enduring
              spatial craft.
            </p>

            <div className="mt-9 grid gap-5 border-t border-ink-dark/12 pt-8 sm:grid-cols-3">
              <div>
                <Sprout className="h-5 w-5 text-forest-sage" aria-hidden="true" />
                <h3 className="mt-3 text-sm font-semibold text-ink-dark">Zero Red Clay Packing</h3>
                <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                  Custom aerated pine-bark, pumice &amp; cocopeat blends tuned per species.
                </p>
              </div>
              <div>
                <Droplets className="h-5 w-5 text-forest-sage" aria-hidden="true" />
                <h3 className="mt-3 text-sm font-semibold text-ink-dark">Organic Stewardship</h3>
                <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                  Cold-pressed neem, vermicompost, and beneficial bio-microbials only.
                </p>
              </div>
              <div>
                <ShieldCheck className="h-5 w-5 text-forest-sage" aria-hidden="true" />
                <h3 className="mt-3 text-sm font-semibold text-ink-dark">Lifetime Care Desk</h3>
                <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                  Direct WhatsApp botanical triage for light, pruning, and repotting advice.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
