import { lazy, Suspense } from "react";
import type { Itinerary } from "@/types";
import { Skeleton } from "@/components/ui/skeleton";

const LeafletMap = lazy(() => import("@/components/leaflet-map"));

interface DynamicMapProps {
  itinerary: Itinerary;
  activeDayIndex: number;
  highlightedActivityIndex?: number | null;
}

export function DynamicMap({
  itinerary,
  activeDayIndex,
  highlightedActivityIndex,
}: DynamicMapProps) {
  return (
    <Suspense
      fallback={
        <div className="flex h-full items-center justify-center bg-muted/30">
          <Skeleton className="h-full w-full" />
        </div>
      }
    >
      <LeafletMap
        itinerary={itinerary}
        activeDayIndex={activeDayIndex}
        highlightedActivityIndex={highlightedActivityIndex}
      />
    </Suspense>
  );
}
