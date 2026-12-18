import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, Compass, Leaf } from 'lucide-react';
import { BUSINESS_CONFIG } from '../../config/businessConfig';
import { BotanicalPicture } from '../common/BotanicalPicture';
import { HeroBotanicalCanvas } from '../three/HeroBotanicalCanvas';
import { useReducedMotion } from '../../hooks/useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

export const HeroSection: React.FC = () => {
  const heroRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (prefersReduced || !contentRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.hero-reveal',
        { y: 14 },
        {
          y: 0,
          duration: 0.7,
          stagger: 0.08,
          ease: 'power2.out',
          clearProps: 'transform',
        }
      );

      if (backdropRef.current && heroRef.current) {
        gsap.fromTo(
          backdropRef.current,
          { scale: 1.0, yPercent: 0 },
          {
            scale: 1.1,
            yPercent: 7,
            ease: 'none',
            scrollTrigger: {
              trigger: heroRef.current,
              start: 'top top',
              end: 'bottom top',
              scrub: 1,
            },
          }
        );
      }
    }, contentRef);
    return () => ctx.revert();
  }, [prefersReduced]);

  return (
    <section
      id="hero-stage"
      ref={heroRef}
      className="relative flex min-h-dvh items-center overflow-hidden bg-forest-deep pt-20 text-ivory"
    >
      {/* Real-world lush botanical conservatory & water rockery photograph with scroll parallax */}
      <div
        ref={backdropRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 will-change-transform"
      >
        <BotanicalPicture
          basePath="/images/hero-conservatory"
          alt="Sunlit living conservatory rockery surrounded by tropical ferns, palms, and natural water"
          width={1600}
          height={1000}
          priority
          sizes="100vw"
          className="h-full w-full object-cover object-center opacity-88"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-forest-deep/90 via-forest-deep/20 to-forest-deep/55" />
      </div>

      {/* Interactive 3D WebGL Botanical foreground foliage & golden pollen atmosphere */}
      <div className="absolute inset-0 z-[1]">
        <HeroBotanicalCanvas triggerRef={heroRef} />
      </div>

      {/* Left readability scrim so headline maintains >= 7:1 contrast over lush greenery */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[2] bg-gradient-to-r from-forest-deep/95 via-forest-deep/75 to-transparent lg:w-[64%]"
      />

      {/* Foreground Editorial Composition */}
      <div
        ref={contentRef}
        className="relative z-10 mx-auto w-full max-w-7xl px-5 pb-24 pt-12 sm:px-8 sm:py-16 lg:py-24"
      >
        <div className="max-w-2xl">
          <div className="hero-reveal mb-4 inline-flex items-center gap-2.5 rounded-full border border-gold-champagne/35 bg-forest-rich/75 px-4 py-1.5 text-xs font-medium text-gold-bright backdrop-blur-md sm:mb-6">
            <Leaf className="h-3.5 w-3.5 text-gold-champagne" aria-hidden="true" />
            <span>
              {BUSINESS_CONFIG.estateAcres} Botanical Sanctuary · Est.{' '}
              {BUSINESS_CONFIG.establishedYear}
            </span>
          </div>

          <h1 className="hero-reveal font-display text-[2.55rem] font-medium leading-[1.03] tracking-tight text-ivory sm:text-6xl lg:text-[4.65rem]">
            Living architecture for serene private sanctuaries.
          </h1>

          <p className="hero-reveal mt-4 max-w-xl text-base leading-relaxed text-ink-light/90 sm:mt-6 sm:text-lg">
            {BUSINESS_CONFIG.brandName} cultivates shade-acclimatized specimen foliage,
            decade-trained bonsai, grafted orchard trees, and bespoke terrace landscapes across{' '}
            {BUSINESS_CONFIG.address.city}.
          </p>

          <div className="hero-reveal mt-6 flex flex-wrap items-center gap-3.5 sm:mt-9 sm:gap-4">
            <a
              href="#catalogue"
              className="inline-flex min-h-[46px] items-center justify-center rounded-full bg-gold-champagne px-6 py-2.5 text-sm font-semibold text-forest-deep shadow-lg transition hover:bg-gold-bright sm:min-h-[48px] sm:px-7 sm:py-3"
            >
              Explore Botanical Catalogue
            </a>
            <a
              href="#walkthrough"
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full border border-gold-champagne/45 bg-forest-deep/65 px-5 py-2.5 text-sm font-medium text-ivory backdrop-blur-md transition hover:border-gold-bright hover:bg-forest-rich sm:min-h-[48px] sm:px-6 sm:py-3"
            >
              <Compass className="h-4 w-4 text-gold-champagne" aria-hidden="true" />
              3D Garden Walkthrough
            </a>
          </div>

          <dl className="hero-reveal mt-7 grid max-w-lg grid-cols-3 gap-4 border-t border-gold-champagne/25 pt-4 sm:mt-12 sm:gap-6 sm:pt-6">
            <div>
              <dt className="text-xs text-ink-mist">Living Archive</dt>
              <dd className="font-display mt-1 text-2xl font-semibold text-ivory tabular-nums sm:text-3xl">
                420+
              </dd>
            </div>
            <div>
              <dt className="text-xs text-ink-mist">Shade Hardening</dt>
              <dd className="font-display mt-1 text-2xl font-semibold text-ivory tabular-nums sm:text-3xl">
                14 Days
              </dd>
            </div>
            <div>
              <dt className="text-xs text-ink-mist">Estate Projects</dt>
              <dd className="font-display mt-1 text-2xl font-semibold text-ivory tabular-nums sm:text-3xl">
                180+
              </dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Scroll Indicator */}
      <a
        href="#about"
        aria-label="Scroll to nursery heritage section"
        className="absolute bottom-7 left-1/2 z-10 hidden -translate-x-1/2 items-center gap-2 rounded-full border border-gold-champagne/25 bg-forest-deep/75 px-4 py-2 text-xs text-ink-mist backdrop-blur-md transition hover:border-gold-champagne hover:text-ivory md:inline-flex"
      >
        <span>Scroll to explore</span>
        <ArrowDown className="h-3.5 w-3.5 animate-bounce text-gold-champagne" aria-hidden="true" />
      </a>
    </section>
  );
};
