import React from 'react';
import { MessageCircle, Phone } from 'lucide-react';
import { BUSINESS_CONFIG, buildWhatsAppLink } from '../../config/businessConfig';

export const WhatsAppFloatButton: React.FC = () => {
  const waHref = buildWhatsAppLink(
    `Hello ${BUSINESS_CONFIG.brandName}, I am browsing your catalogue and would love plant or landscaping advice.`
  );

  return (
    <div className="fixed bottom-5 right-5 z-40 flex items-center gap-2.5">
      <a
        href={BUSINESS_CONFIG.phoneHref}
        aria-label={`Call ${BUSINESS_CONFIG.brandName}`}
        className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-gold-champagne/50 bg-forest-deep/95 text-gold-bright shadow-xl backdrop-blur-md transition hover:scale-105 hover:bg-forest-rich sm:hidden"
      >
        <Phone className="h-5 w-5" aria-hidden="true" />
      </a>

      <a
        href={waHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp with botanical advisor"
        className="inline-flex min-h-[48px] items-center gap-2.5 rounded-full border border-gold-champagne/50 bg-forest-deep/95 px-5 py-3 text-xs font-semibold text-ivory shadow-2xl backdrop-blur-md transition hover:scale-[1.03] hover:border-gold-bright hover:bg-forest-moss"
      >
        <MessageCircle className="h-4 w-4 text-gold-champagne" aria-hidden="true" />
        <span>WhatsApp Concierge</span>
      </a>
    </div>
  );
};
