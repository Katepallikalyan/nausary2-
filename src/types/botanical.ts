export type PlantCategoryId =
  | 'indoor'
  | 'outdoor'
  | 'flowering'
  | 'fruit'
  | 'medicinal'
  | 'bonsai'
  | 'pots';

export type SunlightRequirement =
  | 'Bright Indirect Light'
  | 'Full Morning Sun'
  | 'Filtered Canopy Shade'
  | 'Direct Sun (6+ hrs)';

export type WateringCadence =
  | 'Twice Weekly'
  | 'Weekly Deep Soak'
  | 'Every 10–14 Days'
  | 'Daily Mist & Moist Soil';

export type SpecimenModelType =
  | 'monstera'
  | 'fiddle'
  | 'palm'
  | 'bonsai'
  | 'flowering'
  | 'citrus'
  | 'medicinal'
  | 'planter';

export interface PlantSpecimen {
  id: string;
  slug: string;
  name: string;
  botanicalName: string;
  category: PlantCategoryId;
  priceInr: number;
  potIncluded: string;
  heightRange: string;
  sunlight: SunlightRequirement;
  watering: WateringCadence;
  humidity: string;
  petSafe: boolean;
  airPurifying: boolean;
  badge?: string;
  imageBase: string; // e.g., '/images/plants/monstera-deliciosa' -> .avif / .webp
  alt: string;
  shortNote: string;
  careGuide: {
    soil: string;
    fertilizer: string;
    acclimatization: string;
    warningSign: string;
  };
  model3DType: SpecimenModelType;
  accentHex: string;
}

export interface CategoryChapter {
  id: PlantCategoryId;
  title: string;
  latinSubtitle: string;
  summary: string;
  environmentNote: string;
  heroImageBase: string;
  heroAlt: string;
  featuredCountLabel: string;
}

export interface LandscapingService {
  id: string;
  category: 'Garden Landscaping' | 'Terrace Garden Development' | 'Commercial & Residential';
  title: string;
  subtitle: string;
  timeline: string;
  idealFor: string;
  deliverables: string[];
  imageBase: string;
  imageAlt: string;
}

export interface GalleryTransformation {
  id: string;
  title: string;
  location: string;
  scope: 'Terrace Sanctuary' | 'Private Courtyard' | 'Villa Estate' | 'Commercial Atrium';
  areaSqFt: string;
  duration: string;
  description: string;
  beforeImageBase?: string;
  beforeAlt?: string;
  afterImageBase: string;
  afterAlt: string;
  keySpecies: string[];
}
