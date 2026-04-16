"use client";

import { DynamicMap } from "@/components/dynamic-map";

export function TripMapPanel({ itinerary, activeDayIndex, highlightedActivityIndex }) {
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
