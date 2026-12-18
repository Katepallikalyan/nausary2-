export interface BusinessConfig {
  isDemoShowcase: boolean;
  demoNotice: string;
  brandName: string;
  legalName: string;
  tagline: string;
  establishedYear: number;
  estateAcres: string;
  phoneDisplay: string;
  phoneHref: string;
  whatsappNumber: string; // E.164 digits only without '+' for wa.me links
  email: string;
  address: {
    street: string;
    locality: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
    fullLine: string;
  };
  hours: {
    weekdays: string;
    weekends: string;
    notes: string;
  };
  coordinates: {
    lat: number;
    lng: number;
    googleMapsQuery: string;
    googleMapsEmbedUrl: string;
    googleMapsDirectionsUrl: string;
  };
  social: {
    instagramHandle: string;
    instagramUrl: string;
    pinterestUrl: string;
  };
}

/**
 * Central Business Configuration
 * Update this single file to rebrand the nursery, update phone/WhatsApp routing,
 * or point Google Maps to a live estate address before production deployment.
 */
export const BUSINESS_CONFIG: BusinessConfig = {
  isDemoShowcase: true,
  demoNotice:
    'Demo Showcase Portfolio — Sample business details configured for presentation. Update src/config/businessConfig.ts before client launch.',
  brandName: 'Aranya Atelier',
  legalName: 'Aranya Atelier Botanical Nursery & Landscape Studio',
  tagline: 'Curated Specimens. Living Architecture.',
  establishedYear: 2014,
  estateAcres: '4.5-Acre',
  phoneDisplay: '+91 98450 00142',
  phoneHref: 'tel:+919845000142',
  whatsappNumber: '919845000142',
  email: 'concierge@aranya-atelier.example',
  address: {
    street: 'Plot 18, Kanakapura Botanical Boulevard, Kaggalipura',
    locality: 'South Bengaluru Greenbelt',
    city: 'Bengaluru',
    state: 'Karnataka',
    postalCode: '560082',
    country: 'India',
    fullLine:
      'Plot 18, Kanakapura Botanical Boulevard, Kaggalipura, Bengaluru, Karnataka 560082, India',
  },
  hours: {
    weekdays: 'Tuesday – Friday · 8:30 AM – 6:30 PM',
    weekends: 'Saturday – Sunday · 8:00 AM – 7:30 PM',
    notes: 'Monday open by private landscape consultation only',
  },
  coordinates: {
    lat: 12.7897,
    lng: 77.5162,
    googleMapsQuery: 'Kanakapura Road Kaggalipura Bengaluru Karnataka 560082',
    googleMapsEmbedUrl:
      'https://maps.google.com/maps?q=12.7897,77.5162&z=14&output=embed',
    googleMapsDirectionsUrl:
      'https://www.google.com/maps/search/?api=1&query=12.7897,77.5162',
  },
  social: {
    instagramHandle: '@aranya.atelier.demo',
    instagramUrl: '#contact',
    pinterestUrl: '#gallery',
  },
};

export function buildWhatsAppLink(message: string): string {
  const encoded = encodeURIComponent(message);
  return `https://wa.me/${BUSINESS_CONFIG.whatsappNumber}?text=${encoded}`;
}
