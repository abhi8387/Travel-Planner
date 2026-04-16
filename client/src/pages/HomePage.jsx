import { HeroSection } from "@/components/landing/hero-section";
import { FeatureGrid } from "@/components/landing/feature-grid";
import { TripForm } from "@/components/trip-form";

export function HomePage() {
  return (
    <>
      <HeroSection />
      <FeatureGrid />
      <section id="plan" className="mx-auto max-w-3xl px-6 py-16 md:py-24">
        <TripForm />
      </section>
    </>
  );
}
