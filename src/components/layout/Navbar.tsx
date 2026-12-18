import React, { useEffect, useState } from 'react';
import { Menu, Phone, X } from 'lucide-react';
import { BUSINESS_CONFIG } from '../../config/businessConfig';
import { BrandMark } from '../common/BrandMark';

const NAV_ITEMS = [
  { label: 'About', href: '#about' },
  { label: 'Collections', href: '#collections' },
  { label: 'Catalogue', href: '#catalogue' },
  { label: '3D Garden', href: '#walkthrough' },
  { label: 'Landscaping', href: '#landscaping' },
  { label: 'Gallery', href: '#gallery' },
  { label: 'Care', href: '#care' },
  { label: 'Contact', href: '#contact' },
];

export const Navbar: React.FC = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [mobileOpen]);

  return (
    <header
      style={scrolled ? { backgroundColor: '#0B1D14' } : undefined}
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-150 ${
        scrolled
          ? 'border-b border-gold-champagne/25 bg-[#0B1D14] py-3 shadow-lg'
          : 'bg-gradient-to-b from-forest-deep/85 via-forest-deep/40 to-transparent py-5'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
        <a
          href="#hero-stage"
          className="group inline-flex shrink-0 items-center gap-3 text-ivory focus-visible:rounded-lg"
        >
          <BrandMark className="h-9 w-9 shrink-0 text-ivory transition-transform duration-300 group-hover:scale-105" />
          <div className="leading-tight whitespace-nowrap">
            <span className="font-display block text-xl font-semibold tracking-wide text-ivory sm:text-2xl">
              {BUSINESS_CONFIG.brandName}
            </span>
            <span className="block text-[11px] tracking-[0.14em] text-gold-bright">
              Nursery &amp; Landscape Studio
            </span>
          </div>
        </a>

        <nav className="hidden items-center gap-5 xl:gap-6 lg:flex" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="whitespace-nowrap text-sm font-medium text-ink-light/85 transition-colors hover:text-gold-bright"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2.5">
          <a
            href={BUSINESS_CONFIG.phoneHref}
            className="hidden min-h-[42px] items-center gap-2 whitespace-nowrap rounded-full border border-gold-champagne/35 px-4 text-xs font-medium text-ivory transition hover:border-gold-bright hover:bg-forest-rich sm:inline-flex"
            aria-label={`Call ${BUSINESS_CONFIG.brandName} at ${BUSINESS_CONFIG.phoneDisplay}`}
          >
            <Phone className="h-3.5 w-3.5 shrink-0 text-gold-champagne" aria-hidden="true" />
            <span className="tabular-nums">{BUSINESS_CONFIG.phoneDisplay}</span>
          </a>

          <a
            href="#quote-request"
            className="hidden min-h-[42px] items-center whitespace-nowrap rounded-full bg-gold-champagne px-5 text-xs font-semibold text-forest-deep transition hover:bg-gold-bright md:inline-flex"
          >
            Consult
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-gold-champagne/35 bg-forest-rich/80 text-ivory transition hover:border-gold-bright lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Animated Mobile Navigation Drawer */}
      <div
        id="mobile-nav-drawer"
        className={`fixed inset-x-0 top-[68px] bottom-0 z-40 overflow-y-auto bg-[#0B1D14]/[0.97] px-6 py-8 backdrop-blur-xl transition-all duration-300 lg:hidden ${
          mobileOpen
            ? 'pointer-events-auto translate-y-0 opacity-100'
            : 'pointer-events-none -translate-y-4 opacity-0'
        }`}
      >
        <nav className="flex flex-col gap-2" aria-label="Mobile navigation">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="flex min-h-[48px] items-center justify-between border-b border-gold-champagne/15 py-2 font-display text-2xl text-ivory transition hover:text-gold-bright"
            >
              <span>{item.label}</span>
              <span className="text-sm text-gold-champagne" aria-hidden="true">
                0{NAV_ITEMS.indexOf(item) + 1}
              </span>
            </a>
          ))}
        </nav>

        <div className="mt-8 flex flex-col gap-3">
          <a
            href={BUSINESS_CONFIG.phoneHref}
            onClick={() => setMobileOpen(false)}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-gold-champagne/45 px-5 text-sm font-medium text-ivory"
          >
            <Phone className="h-4 w-4 text-gold-champagne" aria-hidden="true" />
            Call {BUSINESS_CONFIG.phoneDisplay}
          </a>
          <a
            href="#quote-request"
            onClick={() => setMobileOpen(false)}
            className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-gold-champagne px-5 text-sm font-semibold text-forest-deep"
          >
            Request Landscaping Quote
          </a>
        </div>
      </div>
    </header>
  );
};
