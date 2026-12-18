import React from 'react';
import { Phone, MessageCircle } from 'lucide-react';
import { BUSINESS_CONFIG, buildWhatsAppLink } from '../../config/businessConfig';
import { BrandMark } from '../common/BrandMark';

export const Footer: React.FC = () => {
  const waHref = buildWhatsAppLink(
    `Hello ${BUSINESS_CONFIG.brandName}, I would like to connect with a botanical advisor.`
  );

  return (
    <footer className="border-t border-gold-champagne/20 bg-forest-deep py-14 text-ivory">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="flex items-center gap-3">
              <BrandMark className="h-9 w-9 text-ivory" />
              <div>
                <p className="font-display text-2xl font-semibold">{BUSINESS_CONFIG.brandName}</p>
                <p className="text-xs text-gold-bright">{BUSINESS_CONFIG.tagline}</p>
              </div>
            </div>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-ink-mist">
              {BUSINESS_CONFIG.legalName}. {BUSINESS_CONFIG.address.fullLine}
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <a
                href={BUSINESS_CONFIG.phoneHref}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-gold-champagne/35 px-4 text-xs font-medium text-ivory hover:border-gold-bright"
              >
                <Phone className="h-3.5 w-3.5 text-gold-champagne" aria-hidden="true" />
                {BUSINESS_CONFIG.phoneDisplay}
              </a>
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-gold-champagne px-4 text-xs font-semibold text-forest-deep hover:bg-gold-bright"
              >
                <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                WhatsApp Desk
              </a>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-gold-champagne">
                Nursery
              </h3>
              <ul className="mt-3 space-y-2 text-sm text-ink-mist">
                <li>
                  <a href="#about" className="hover:text-ivory">
                    Heritage &amp; Shade House
                  </a>
                </li>
                <li>
                  <a href="#collections" className="hover:text-ivory">
                    7 Botanical Worlds
                  </a>
                </li>
                <li>
                  <a href="#catalogue" className="hover:text-ivory">
                    Interactive Catalogue
                  </a>
                </li>
                <li>
                  <a href="#care" className="hover:text-ivory">
                    Care Sanctuary
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-gold-champagne">
                Architecture
              </h3>
              <ul className="mt-3 space-y-2 text-sm text-ink-mist">
                <li>
                  <a href="#walkthrough" className="hover:text-ivory">
                    3D Garden Walkthrough
                  </a>
                </li>
                <li>
                  <a href="#landscaping" className="hover:text-ivory">
                    Landscaping Services
                  </a>
                </li>
                <li>
                  <a href="#gallery" className="hover:text-ivory">
                    Before &amp; After Gallery
                  </a>
                </li>
                <li>
                  <a href="#quote-request" className="hover:text-ivory">
                    Request Quotation
                  </a>
                </li>
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-gold-champagne">
                Visiting Hours
              </h3>
              <p className="mt-3 text-xs leading-relaxed text-ink-mist">
                {BUSINESS_CONFIG.hours.weekdays}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-ink-mist">
                {BUSINESS_CONFIG.hours.weekends}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col justify-between gap-4 border-t border-gold-champagne/20 pt-6 text-xs text-ink-mist sm:flex-row sm:items-center">
          <p>{BUSINESS_CONFIG.demoNotice}</p>
          <p className="shrink-0">
            © {new Date().getFullYear()} {BUSINESS_CONFIG.brandName} · Static Spark-Ready Build
          </p>
        </div>
      </div>
    </footer>
  );
};
