import { Navbar } from '@/components/navbar';
import { HeroSection } from '@/components/hero-section';
import { FeatureCards } from '@/components/feature-cards';
import { BandScorePredictor } from '@/components/band-score-predictor';
import { Testimonials } from '@/components/testimonials';
import { Footer } from '@/components/footer';
import { CtaSection } from '@/components/cta-section';

export default function Home() {
  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <Navbar />
      <main className="flex-1">
        <HeroSection />
        <FeatureCards />
        <BandScorePredictor />
        <CtaSection />
        <Testimonials />
      </main>
      <Footer />
    </div>
  );
}
