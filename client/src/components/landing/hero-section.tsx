import { ArrowDown, Globe, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,hsl(var(--primary)/0.15),transparent)]" />

      <div className="mx-auto max-w-4xl px-4 pb-16 pt-20 sm:pt-28 md:pt-32">
        <div className="text-center space-y-6">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 rounded-full border bg-background/80 backdrop-blur px-4 py-1.5 text-sm text-muted-foreground">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            Powered by Gemini AI
          </div>

          {/* Headline */}
          <h1 className="text-5xl font-extrabold tracking-tight sm:text-6xl lg:text-7xl">
            Your next adventure,{" "}
            <span className="bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              planned in seconds
            </span>
          </h1>

          {/* Subheadline */}
          <p className="mx-auto max-w-2xl text-lg text-muted-foreground sm:text-xl">
            Tell us the destination. Our AI builds a complete day-by-day
            itinerary with interactive maps, real-time weather alerts,
            budget estimates, and indoor backup plans — so you never
            miss a moment.
          </p>

          {/* CTA */}
          <div className="flex flex-col items-center gap-3 pt-4">
            <a href="#plan">
              <Button size="lg" className="gap-2 text-base px-8 py-6 shadow-lg shadow-primary/20">
                <Globe className="h-5 w-5" />
                Start Planning — It&apos;s Free
              </Button>
            </a>
            <a
              href="#plan"
              className="flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              <ArrowDown className="h-3.5 w-3.5 animate-bounce" />
              Scroll to plan your trip
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
