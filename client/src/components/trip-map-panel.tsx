"use client";

import type { Itinerary } from "@/types";
import { DynamicMap } from "@/components/dynamic-map";

interface TripMapPanelProps {
  itinerary: Itinerary;
  activeDayIndex: number;
  highlightedActivityIndex?: number | null;
}

export function TripMapPanel({ itinerary, activeDayIndex, highlightedActivityIndex }: TripMapPanelProps) {
  return (
    <div className="h-full w-full">
      <DynamicMap
        itinerary={itinerary}
        activeDayIndex={activeDayIndex}
        highlightedActivityIndex={highlightedActivityIndex}
      />
    </div>
  );
}
