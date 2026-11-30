import CTA from "../features/landing/CTA";
import FeatureGrid from "../features/landing/features/FeatureGrid";
import Footer from "../features/landing/Footer";
import Header from "../features/landing/Header";
import HeroSection from "../features/landing/HeroSection";
import HowItWorks from "../features/landing/HowItWorks";

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-paper text-ink">
      <Header />
      <HeroSection />
      <FeatureGrid />
      <HowItWorks />
      <CTA />
      <Footer />
    </main>
  );
}
