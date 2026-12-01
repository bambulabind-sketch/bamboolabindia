import { HeroSlider } from '@/features/homepage/components/hero-slider';
import { DiscoveryGrid } from '@/features/homepage/components/discovery-grid';
import { PrintingInspirationSection } from '@/features/homepage/components/printing-inspiration-section';
import { GettingStartedSection } from '@/features/homepage/components/getting-started-section';
import { ReviewsCarousel } from '@/features/homepage/components/reviews-carousel';
import { AwardsSection } from '@/features/homepage/components/awards-section';
import { getHomepage } from '@/features/homepage/services/homepage.server';
export const dynamic = 'force-dynamic';
export default async function HomePage() {
  const content = await getHomepage();
  return (
    <main id="main-content">
      <HeroSlider slides={content.slides} />
      <DiscoveryGrid />
      <PrintingInspirationSection />
      <GettingStartedSection />
      <ReviewsCarousel />
      <AwardsSection />
    </main>
  );
}
