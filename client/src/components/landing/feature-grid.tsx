import {
  Sparkles,
  CloudSun,
  Map,
  CloudUpload,
} from "lucide-react";

const FEATURES = [
  {
    icon: Sparkles,
    title: "AI-Powered Precision",
    description:
      "Gemini generates optimized, geographically-clustered itineraries with real venue coordinates and cost estimates.",
  },
  {
    icon: CloudSun,
    title: "Live Weather Integration",
    description:
      "5-day forecasts surface rain warnings and highlight indoor backup activities so your plans adapt to any weather.",
  },
  {
    icon: Map,
    title: "Interactive Mapping",
    description:
      "Every activity pinned on a live Leaflet map with color-coded day markers, popups, and auto-fit bounds.",
  },
  {
    icon: CloudUpload,
    title: "Cloud Sync & Sharing",
    description:
      "Save trips to the cloud, access them from any device, and share read-only links with fellow travelers.",
  },
] as const;

export function FeatureGrid() {
  return (
    <section className="border-t bg-muted/30">
      <div className="mx-auto max-w-5xl px-4 py-20 md:px-6">
        <div className="text-center mb-12">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Everything you need to travel smarter
          </h2>
          <p className="mt-2 text-muted-foreground">
            One prompt. A complete trip — maps, schedules, budgets, and backups.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((feature) => (
            <div
              key={feature.title}
              className="group rounded-xl border bg-background/80 backdrop-blur p-6 transition-shadow hover:shadow-lg"
            >
              <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary/20">
                <feature.icon className="h-5 w-5" />
              </div>
              <h3 className="text-sm font-semibold">{feature.title}</h3>
              <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
