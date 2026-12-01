import { HeroSection } from '../components/home/HeroSection';
import { InclinedMarquee } from '../components/home/InclinedMarquee';
import { TargetAudienceSection } from '../components/home/TargetAudienceSection';
import { AboutHighlightSection } from '../components/home/AboutHighlightSection';
import { ServicesCarouselSection } from '../components/home/ServicesCarouselSection';
import { InvoiceSavingsPinSection } from '../components/home/InvoiceSavingsPinSection';
import { ProcessStepsSection } from '../components/home/ProcessStepsSection';
import { GalleryBentoSection } from '../components/home/GalleryBentoSection';
import { TestimonialsSection } from '../components/home/TestimonialsSection';
import { BottomCtaSection } from '../components/home/BottomCtaSection';
import type { GalleryPhoto, SolesluzService } from '../data/solesluzData';

interface HomePageProps {
  onNavigateRoute: (to: string) => void;
  onSelectService: (service: SolesluzService) => void;
  onOpenLightbox: (photos: GalleryPhoto[], index: number) => void;
}

export function HomePage({
  onNavigateRoute,
  onSelectService,
  onOpenLightbox,
}: HomePageProps) {
  return (
    <>
      <HeroSection onNavigateRoute={onNavigateRoute} />
      <InclinedMarquee />
      <TargetAudienceSection onNavigateRoute={onNavigateRoute} />
      <AboutHighlightSection />
      <ServicesCarouselSection onSelectService={onSelectService} />
      <InvoiceSavingsPinSection />
      <ProcessStepsSection />
      <GalleryBentoSection onOpenLightbox={onOpenLightbox} />
      <TestimonialsSection />
      <BottomCtaSection />
    </>
  );
}
