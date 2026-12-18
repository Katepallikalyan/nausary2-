import type { GalleryTransformation, LandscapingService } from '../types/botanical';

export const LANDSCAPING_SERVICES: LandscapingService[] = [
  {
    id: 'garden-landscaping',
    category: 'Garden Landscaping',
    title: 'Architectural Estate & Courtyard Landscaping',
    subtitle: 'Full-cycle site grading, microclimate zoning, mature tree planting, and ambient landscape illumination.',
    timeline: '4 – 8 Weeks Execution',
    idealFor: 'Private villas, farmhouses, and courtyard residences',
    deliverables: [
      '3D botanical massing & sun-path shadow modeling',
      'Sub-surface French drains & smart drip-irrigation manifolds',
      'Mature structural trees, layered shrubs & natural stone hardscaping',
      '2700K architectural brass path & canopy uplighting',
    ],
    imageBase: '/images/services/garden-landscaping',
    imageAlt: 'Sunlit mossy woodland garden and tranquil pond surrounded by Japanese maples and evergreens',
  },
  {
    id: 'terrace-development',
    category: 'Terrace Garden Development',
    title: 'Elevated Terrace & Penthouse Sanctuaries',
    subtitle: 'Engineered lightweight soil profiles, waterproofing protection, cedar pergolas, and wind-calibrated greenery.',
    timeline: '3 – 6 Weeks Execution',
    idealFor: 'Urban penthouses, rooftop decks, and sky balconies',
    deliverables: [
      'Multi-membrane EPDM root-barrier waterproofing & drainage mats',
      'Ultra-lightweight expanded clay (LECA) + coco-perlite structural planters',
      'Custom teak decks, cedar louvered pergolas & acoustic water bowls',
      'Automated timer-controlled drip lines with seasonal pruning plans',
    ],
    imageBase: '/images/services/terrace-after',
    imageAlt: 'Transformed elevated rooftop sanctuary with manicured lawn, clipped botanical borders, and reflection pool',
  },
  {
    id: 'commercial-residential',
    category: 'Commercial & Residential',
    title: 'Commercial Atriums & Turnkey Villa Care',
    subtitle: 'Biophilic corporate lobbies, boutique hospitality grounds, and ongoing horticultural stewardship.',
    timeline: 'Custom Phased Retainer',
    idealFor: 'Boutique hotels, architectural offices, gated estates & clinics',
    deliverables: [
      'Low-light acclimatized lobby installations & vertical green walls',
      'Uniform architectural planter palettes in travertine, stone & brass',
      'Bi-weekly horticulturalist inspections, leaf grooming & pest wellness',
      'Guaranteed specimen rotation & seasonal flowering refreshes',
    ],
    imageBase: '/images/services/commercial-atrium',
    imageAlt: 'Arched glass conservatory walkway draped with lush vines and tropical palms',
  },
];

export const GALLERY_TRANSFORMATIONS: GalleryTransformation[] = [
  {
    id: 'indiranagar-sky-terrace',
    title: 'The Canopy Sky Terrace',
    location: 'Sample Showcase · Elevated Penthouse Roof',
    scope: 'Terrace Sanctuary',
    areaSqFt: '1,450 sq.ft',
    duration: '5 Weeks',
    description:
      'Reimagined a stark bare concrete slab into a shaded botanical lounge with cedar pergola architecture, lightweight travertine troughs, bird-of-paradise screening, and a quiet dark basalt reflection pool.',
    beforeImageBase: '/images/gallery/terrace-before',
    beforeAlt: 'Sun-baked concrete urban rooftops before botanical greening and hedge installation',
    afterImageBase: '/images/gallery/terrace-after',
    afterAlt: 'Transformed elevated rooftop garden lawn framed by formal clipped borders and reflection basin',
    keySpecies: ['Strelitzia nicolai', 'Dypsis lutescens', 'Ficus microcarpa Bonsai', 'Jasmine & White Plumeria'],
  },
  {
    id: 'courtyard-reflection-pavilion',
    title: 'Basalt Courtyard & Water Mirror',
    location: 'Sample Showcase · Modern Residence Atrium',
    scope: 'Private Courtyard',
    areaSqFt: '920 sq.ft',
    duration: '4 Weeks',
    description:
      'Designed around an off-center dark stone water mirror anchored by a 20-year sculpted Ficus canopy, floating limestone stepping pads, and shaded fern borders.',
    beforeImageBase: '/images/gallery/courtyard-before',
    beforeAlt: 'Unplanted stone-paved courtyard patio beside garden wall prior to botanical installation',
    afterImageBase: '/images/gallery/courtyard-after',
    afterAlt: 'Landscaped stone-flagged courtyard framed by sculpted terracotta citrus planters and clipped greens',
    keySpecies: ['Ficus Retusa Specimen', 'Howea forsteriana', 'Boston & Birdnest Ferns', 'Peace Lily Sensation'],
  },
  {
    id: 'deccan-estate-lawn',
    title: 'Silver Palm Estate Promenade',
    location: 'Sample Showcase · Villa Grounds',
    scope: 'Villa Estate',
    areaSqFt: '4,800 sq.ft',
    duration: '7 Weeks',
    description:
      'Framed an expansive limestone garden walk with specimen Silver Bismarckia palms, flowering champagne hibiscus borders, and warm architectural uplighting.',
    afterImageBase: '/images/gallery/villa-estate',
    afterAlt: 'Lush luxury villa estate walkway bordered by silver palms, stone planters, and golden sunset illumination',
    keySpecies: ['Bismarckia nobilis', 'Alphonso Graft', 'Crimson Hibiscus', 'Fountain Grasses'],
  },
  {
    id: 'veranda-atrium-sanctuary',
    title: 'Timber & Stone Biophilic Atrium',
    location: 'Sample Showcase · Boutique Studio Lobby',
    scope: 'Commercial Atrium',
    areaSqFt: '2,100 sq.ft',
    duration: '6 Weeks',
    description:
      'Transformed a double-height architectural workspace into a calming indoor botanical conservatory using fluted stone vessels and living shade canopies.',
    afterImageBase: '/images/gallery/commercial-atrium',
    afterAlt: 'Serene architectural lobby atrium featuring towering Monstera, Fiddle Leaf Figs, and fluted sandstone vessels',
    keySpecies: ['Ficus lyrata', 'Monstera deliciosa', 'Kentia Royal Palm', 'Silver Calathea'],
  },
];

export interface CarePrinciple {
  id: string;
  title: string;
  metric: string;
  summary: string;
  guidelines: string[];
  seasonTip: string;
}

export const CARE_SANCTUARY_GUIDES: CarePrinciple[] = [
  {
    id: 'light',
    title: 'Light Calibration & Orientation',
    metric: '150 – 2,500 Foot-Candles',
    summary:
      'Most indoor plant stress stems from misjudging how sharply window glass filters luminosity every three feet inward.',
    guidelines: [
      'East-facing light provides cool morning rays ideal for Orchids, Fiddle Leaf Figs, and Tulsi.',
      'Filtered indirect sun (4–7 ft from bright windows) preserves crisp Monstera fenestrations without scorch.',
      'Rotate specimen pots 90° every ten days so trunks grow erect without leaning toward glass.',
    ],
    seasonTip: 'In peak April–May heat, draw sheer linen curtains between 12 PM and 3:30 PM on west glass.',
  },
  {
    id: 'watering',
    title: 'Root-Zone Hydration Rhythm',
    metric: 'Finger Test · Top 2 Inches',
    summary:
      'Roots breathe oxygen as well as water. Deep thorough watering followed by clean aeration prevents fungal decline.',
    guidelines: [
      'Always water slowly around the pot perimeter until 10% flows clear from the drainage saucer.',
      'Discard standing saucer water after 20 minutes; never leave roots submerged overnight.',
      'Use rested tap water or RO water for Calathea, Peace Lily, and Orchids to prevent mineral tip-burn.',
    ],
    seasonTip: 'During monsoon months, halve watering frequency for indoor foliage as humidity exceeds 75%.',
  },
  {
    id: 'substrate',
    title: 'Living Mineral Soil Blends',
    metric: 'pH 6.0 – 6.8 Porous Matrix',
    summary:
      'Dense red clay suffocates potted roots indoors. Our nursery calibrates species-specific aerated mixes.',
    guidelines: [
      'Aroid Mix (Monstera, Philodendron): pine bark chunks, cocopeat, perlite, and horticultural charcoal.',
      'Bonsai & Cactus Mix: crushed volcanic pumice, akadama granules, and coarse river grit.',
      'Orchard & Citrus Mix: rich vermicompost, loamy soil, crushed bone-meal, and neem cake protection.',
    ],
    seasonTip: 'Top-dress pots annually with 1 inch of fresh worm castings at spring equinox.',
  },
  {
    id: 'acclimatization',
    title: 'Greenhouse-to-Home Transition',
    metric: '14-Day Shade Adaptation',
    summary:
      'Every indoor specimen at Aranya Atelier undergoes staged shade-house hardening before dispatch.',
    guidelines: [
      'Expect 2–3 older bottom leaves to yellow naturally during the first fortnight as plants adjust.',
      'Avoid repotting for the first 3 weeks after delivery unless root-bound in transit nursery bags.',
      'Keep new arrivals away from direct air-conditioner vents or dry ceiling heater drafts.',
    ],
    seasonTip: 'Gentle leaf-wiping with damp cotton restores chlorophyll photosynthesis and deters spider mites.',
  },
];
