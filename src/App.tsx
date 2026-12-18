import { useState } from 'react';
import type { PlantCategoryId, PlantSpecimen } from './types/botanical';
import { Navbar } from './components/layout/Navbar';
import { HeroSection } from './components/sections/HeroSection';
import { AboutSection } from './components/sections/AboutSection';
import { CollectionWorldsSection } from './components/sections/CollectionWorldsSection';
import { PlantCatalogueSection } from './components/sections/PlantCatalogueSection';
import { WalkthroughSection } from './components/sections/WalkthroughSection';
import { LandscapingSection } from './components/sections/LandscapingSection';
import { GallerySection } from './components/sections/GallerySection';
import { CareGuidanceSection } from './components/sections/CareGuidanceSection';
import { ContactSection } from './components/sections/ContactSection';
import { Footer } from './components/layout/Footer';
import { PlantDetailModal } from './components/modals/PlantDetailModal';
import { WhatsAppFloatButton } from './components/common/WhatsAppFloatButton';
import { ErrorBoundary } from './components/common/ErrorBoundary';

export function App() {
  const [selectedCategory, setSelectedCategory] = useState<PlantCategoryId | 'all'>('all');
  const [activePlant, setActivePlant] = useState<PlantSpecimen | null>(null);
  const [openModalIn3D, setOpenModalIn3D] = useState(false);
  const [quoteService, setQuoteService] = useState<string | undefined>(undefined);

  const handleInspectPlant = (plant: PlantSpecimen, initial3D = false) => {
    setOpenModalIn3D(initial3D);
    setActivePlant(plant);
  };

  return (
    <ErrorBoundary>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-gold-champagne focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-forest-deep"
      >
        Skip to main content
      </a>

      <Navbar />

      <main id="main-content">
        <HeroSection />
        <AboutSection />
        <CollectionWorldsSection
          onExploreCategory={(cat) => setSelectedCategory(cat)}
        />
        <PlantCatalogueSection
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          onInspectPlant={handleInspectPlant}
        />
        <WalkthroughSection />
        <LandscapingSection
          onSelectServiceForQuote={(serviceTitle) => setQuoteService(serviceTitle)}
        />
        <GallerySection />
        <CareGuidanceSection />
        <ContactSection preselectedService={quoteService} />
      </main>

      <Footer />
      <WhatsAppFloatButton />

      <PlantDetailModal
        plant={activePlant}
        initial3D={openModalIn3D}
        onClose={() => setActivePlant(null)}
      />
    </ErrorBoundary>
  );
}

export default App;
