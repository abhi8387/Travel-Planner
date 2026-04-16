import { Compass } from "lucide-react";

export function ExplorePage() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-3xl flex-col items-center justify-center px-6 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
        <Compass className="h-8 w-8 text-muted-foreground" />
      </div>
      <h1 className="mt-6 text-3xl font-bold tracking-tight">Explore</h1>
      <p className="mt-3 max-w-md text-muted-foreground">
        Curated destination collections are on the way. For now, tell us where
        you'd like to go and we'll plan the trip.
      </p>
    </div>
  );
}
