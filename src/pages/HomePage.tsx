import { CateringSection } from '../components/CateringSection';
import { HeritageKitchenSection } from '../components/HeritageKitchenSection';
import { HeritageLandSection } from '../components/HeritageLandSection';
import { HeroWheel } from '../components/HeroWheel';
import { KitchenStory } from '../components/KitchenStory';
import { LandingHero } from '../components/LandingHero';
import { VisitUsSection } from '../components/VisitUsSection';
import type { DishVariant, MenuItem, WheelSpecialCard } from '../types/menu';

interface HomePageProps {
  entranceReady: boolean;
  entranceDelay: number;
  onOrderOnline: () => void;
  onAddToCart: (item: MenuItem, variant?: DishVariant) => void;
  onAddWheelSpecial: (card: WheelSpecialCard) => void;
}

export function HomePage({
  entranceReady,
  entranceDelay,
  onOrderOnline,
  onAddToCart,
  onAddWheelSpecial,
}: HomePageProps) {
  return (
    <>
      <LandingHero
        onOrderOnline={onOrderOnline}
        entranceReady={entranceReady}
        entranceDelay={entranceDelay}
      />

      {/* Page 2: From Our Kitchen to Your Table (slides over the pinned hero) */}
      <KitchenStory />

      <HeroWheel onAddSpecial={onAddWheelSpecial} />

      <HeritageLandSection onAddToCart={onAddToCart} />

      <HeritageKitchenSection />

      <VisitUsSection onOrderOnline={onOrderOnline} />

      <CateringSection />
    </>
  );
}
