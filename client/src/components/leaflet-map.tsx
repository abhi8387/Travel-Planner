"use client";

import { useEffect, useRef } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet-routing-machine";
import "leaflet-routing-machine/dist/leaflet-routing-machine.css";
import type { Itinerary } from "@/types";
import { DAY_COLORS } from "@/lib/constants";

// Fix Leaflet's default marker icon paths (broken in bundled environments)
delete (L.Icon.Default.prototype as unknown as Record<string, unknown>)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

function createDayIcon(dayIndex: number): L.DivIcon {
  const color = DAY_COLORS[dayIndex % DAY_COLORS.length];
  return L.divIcon({
    className: "custom-marker",
    html: `<div style="
      background-color: ${color};
      color: white;
      border-radius: 50%;
      width: 28px;
      height: 28px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 12px;
      font-weight: 700;
      border: 2px solid white;
      box-shadow: 0 2px 4px rgba(0,0,0,0.3);
    ">${dayIndex + 1}</div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    popupAnchor: [0, -14],
  });
}

function createHighlightedDayIcon(dayIndex: number): L.DivIcon {
  const color = DAY_COLORS[dayIndex % DAY_COLORS.length];
  return L.divIcon({
    className: "custom-marker",
    html: `<div style="
      background-color: ${color};
      color: white;
      border-radius: 50%;
      width: 36px;
      height: 36px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 14px;
      font-weight: 700;
      border: 3px solid white;
      box-shadow: 0 0 0 3px ${color}, 0 0 12px ${color}88;
      animation: sim-pulse 1.2s ease-in-out infinite;
    ">${dayIndex + 1}</div>
    <style>
      @keyframes sim-pulse {
        0%, 100% { transform: scale(1); }
        50% { transform: scale(1.15); }
      }
    </style>`,
    iconSize: [36, 36],
    iconAnchor: [18, 18],
    popupAnchor: [0, -18],
  });
}

function createRestaurantIcon(): L.DivIcon {
  return L.divIcon({
    className: "custom-marker",
    html: `<div style="
      background-color: #f59e0b;
      color: white;
      border-radius: 50%;
      width: 20px;
      height: 20px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 11px;
      border: 2px solid white;
      box-shadow: 0 1px 3px rgba(0,0,0,0.3);
    ">&#x1F374;</div>`,
    iconSize: [20, 20],
    iconAnchor: [10, 10],
    popupAnchor: [0, -10],
  });
}

const restaurantIcon = createRestaurantIcon();

function googleSearchUrl(name: string, location: string): string {
  return `https://www.google.com/search?q=${encodeURIComponent(`${name} ${location}`)}`;
}

/**
 * Fits map bounds to the active day's pins on day change.
 */
function FitBoundsToDay({
  itinerary,
  activeDayIndex,
}: {
  itinerary: Itinerary;
  activeDayIndex: number;
}) {
  const map = useMap();
  const prevDayRef = useRef<number | null>(null);

  useEffect(() => {
    const day = itinerary.days[activeDayIndex];
    if (!day) return;

    const points: L.LatLngExpression[] = [];
    for (const activity of day.activities) {
      points.push([activity.latitude, activity.longitude]);
      if (activity.nearbyRestaurants) {
        for (const r of activity.nearbyRestaurants) {
          points.push([r.latitude, r.longitude]);
        }
      }
    }

    if (points.length === 0) return;

    if (prevDayRef.current !== activeDayIndex) {
      prevDayRef.current = activeDayIndex;
      const bounds = L.latLngBounds(points);
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 15 });
    }
  }, [itinerary, activeDayIndex, map]);

  return null;
}

/**
 * Draws real road routes for the active day using Leaflet Routing Machine.
 * On routing error, silently falls back to a straight polyline.
 */
function RoutingLayer({
  itinerary,
  activeDayIndex,
}: {
  itinerary: Itinerary;
  activeDayIndex: number;
}) {
  const map = useMap();
  const routingControlRef = useRef<L.Routing.Control | null>(null);
  const fallbackLineRef = useRef<L.Polyline | null>(null);

  function cleanup() {
    if (routingControlRef.current) {
      try {
        routingControlRef.current.getPlan().setWaypoints([]);
        map.removeControl(routingControlRef.current);
      } catch {
        // Already destroyed
      }
      routingControlRef.current = null;
    }
    if (fallbackLineRef.current) {
      map.removeLayer(fallbackLineRef.current);
      fallbackLineRef.current = null;
    }
  }

  useEffect(() => {
    const day = itinerary.days[activeDayIndex];
    if (!day || day.activities.length < 2) {
      cleanup();
      return;
    }

    cleanup();

    const waypoints = day.activities.map((a) =>
      L.latLng(a.latitude, a.longitude)
    );
    const dayColor = DAY_COLORS[activeDayIndex % DAY_COLORS.length];

    const control = L.Routing.control({
      waypoints,
      routeWhileDragging: false,
      addWaypoints: false,
      fitSelectedRoutes: false,
      showAlternatives: false,
      lineOptions: {
        styles: [
          {
            color: dayColor,
            weight: 5,
            opacity: 0.8,
          },
        ],
        extendToWaypoints: true,
        missingRouteTolerance: 100,
      },
      plan: L.Routing.plan(waypoints, {
        createMarker: () => false as unknown as L.Marker,
      }) as L.Routing.Plan,
    });

    // On routing error, draw a straight-line fallback silently
    control.on("routingerror", () => {
      if (!fallbackLineRef.current) {
        fallbackLineRef.current = L.polyline(waypoints, {
          color: dayColor,
          weight: 5,
          opacity: 0.8,
          lineCap: "round",
          lineJoin: "round",
        }).addTo(map);
      }
    });

    control.addTo(map);
    routingControlRef.current = control;

    // Hide the itinerary container that routing machine creates
    const containers = document.querySelectorAll(".leaflet-routing-container");
    containers.forEach((el) => {
      (el as HTMLElement).style.display = "none";
    });

    return () => {
      cleanup();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [itinerary, activeDayIndex, map]);

  return null;
}

interface LeafletMapProps {
  itinerary: Itinerary;
  activeDayIndex: number;
  highlightedActivityIndex?: number | null;
}

export default function LeafletMap({
  itinerary,
  activeDayIndex,
  highlightedActivityIndex,
}: LeafletMapProps) {
  const activeDay = itinerary.days[activeDayIndex];
  const location = itinerary.resolvedLocation;

  return (
    <MapContainer
      center={[0, 0]}
      zoom={2}
      className="h-full w-full"
      style={{ minHeight: "300px" }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <FitBoundsToDay itinerary={itinerary} activeDayIndex={activeDayIndex} />
      <RoutingLayer itinerary={itinerary} activeDayIndex={activeDayIndex} />

      {/* Inactive day polylines (straight lines, faded) */}
      {itinerary.days.map((day, dayIndex) => {
        if (dayIndex === activeDayIndex || day.activities.length < 2) return null;
        const dayColor = DAY_COLORS[dayIndex % DAY_COLORS.length];
        const positions: [number, number][] = day.activities.map((a) => [
          a.latitude,
          a.longitude,
        ]);
        return (
          <Polyline
            key={`inactive-${dayIndex}`}
            positions={positions}
            pathOptions={{
              color: dayColor,
              weight: 3,
              opacity: 0.25,
              lineCap: "round",
              lineJoin: "round",
            }}
          />
        );
      })}

      {/* Activity markers */}
      {itinerary.days.map((day, dayIndex) =>
        day.activities.map((activity, actIndex) => {
          const isActiveDay = dayIndex === activeDayIndex;
          const isHighlighted =
            isActiveDay &&
            highlightedActivityIndex != null &&
            actIndex === highlightedActivityIndex;

          return (
            <Marker
              key={`${dayIndex}-${actIndex}`}
              position={[activity.latitude, activity.longitude]}
              icon={
                isHighlighted
                  ? createHighlightedDayIcon(dayIndex)
                  : createDayIcon(dayIndex)
              }
              opacity={isActiveDay ? 1 : 0.4}
              zIndexOffset={isHighlighted ? 1000 : 0}
            >
              <Popup>
                <div className="min-w-[200px] max-w-[260px]">
                  <p className="font-semibold text-sm">{activity.name}</p>
                  <p className="text-xs text-gray-600 mt-0.5">
                    {activity.time} · {activity.costEstimate}
                  </p>
                  {activity.whyThisPlace && (
                    <p className="text-xs text-gray-500 mt-1.5 leading-relaxed italic">
                      {activity.whyThisPlace}
                    </p>
                  )}
                  <p className="text-xs text-gray-400 mt-1.5">
                    Day {day.dayNumber} — {day.title}
                  </p>
                  <a
                    href={googleSearchUrl(activity.name, location)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block mt-2 text-xs font-medium text-blue-600 hover:underline"
                  >
                    Search on Google &rarr;
                  </a>
                </div>
              </Popup>
            </Marker>
          );
        })
      )}

      {/* Nearby restaurant markers (active day only) */}
      {activeDay?.activities.map((activity, actIndex) =>
        activity.nearbyRestaurants?.map((restaurant, rIdx) => (
          <Marker
            key={`r-${actIndex}-${rIdx}`}
            position={[restaurant.latitude, restaurant.longitude]}
            icon={restaurantIcon}
            opacity={0.85}
          >
            <Popup>
              <div className="min-w-[160px]">
                <p className="font-semibold text-sm">{restaurant.name}</p>
                <p className="text-xs text-gray-600 mt-0.5">
                  {restaurant.cuisine} · {restaurant.costEstimate}
                </p>
                <a
                  href={googleSearchUrl(restaurant.name, location)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block mt-1.5 text-xs font-medium text-blue-600 hover:underline"
                >
                  Search on Google &rarr;
                </a>
              </div>
            </Popup>
          </Marker>
        ))
      )}
    </MapContainer>
  );
}
