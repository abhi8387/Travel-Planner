"use client";

import { Calendar } from "lucide-react";
import type { Activity, Itinerary } from "@/types";
import type { DayForecast } from "@/lib/weather";
import { ActivityCard } from "@/components/activity-card";
import { AddActivityButton } from "@/components/add-activity-button";
import { DAY_COLORS } from "@/lib/constants";

interface TripTimelinePanelProps {
  itinerary: Itinerary;
  activeDayIndex: number;
  onDayChange: (index: number) => void;
  onSwap?: (dayIndex: number, activityIndex: number) => void;
  onReplace?: (dayIndex: number, activityIndex: number, newActivity: Activity) => void;
  onDelete?: (dayIndex: number, activityIndex: number) => void;
  onAdd?: (dayIndex: number, newActivity: Activity) => void;
  readOnly: boolean;
  weatherMap?: Map<string, DayForecast>;
  highlightedDayIndex?: number;
  highlightedActivityIndex?: number | null;
}

function WeatherBadge({ forecast }: { forecast: DayForecast }) {
  return (
    <span
      className={`inline-flex items-center gap-1 text-xs ${
        forecast.isRainy ? "text-amber-600 font-medium" : "text-muted-foreground"
      }`}
      title={forecast.description}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`https://openweathermap.org/img/wn/${forecast.icon}.png`}
        alt={forecast.description}
        width={20}
        height={20}
        className="inline-block"
      />
      {forecast.tempMin}–{forecast.tempMax}°C
    </span>
  );
}

export function TripTimelinePanel({
  itinerary,
  activeDayIndex,
  onDayChange,
  onSwap,
  onReplace,
  onDelete,
  onAdd,
  readOnly,
  weatherMap,
  highlightedDayIndex,
  highlightedActivityIndex,
}: TripTimelinePanelProps) {
  return (
    <div className="space-y-6 p-4 pb-8 overflow-y-auto">
      {/* Header */}
      <div>
        <h2 className="text-lg font-semibold">
          {itinerary.resolvedLocation}
        </h2>
        <p className="text-sm text-muted-foreground">
          {itinerary.days.length} day{itinerary.days.length !== 1 ? "s" : ""} ·{" "}
          {itinerary.pacing} pacing
          {itinerary.estimatedTotalBudget && (
            <span> · Est. {itinerary.estimatedTotalBudget}</span>
          )}
        </p>
      </div>

      {/* Day-by-day timeline */}
      {itinerary.days.map((day, dayIndex) => {
        const isActive = dayIndex === activeDayIndex;
        const dayColor = DAY_COLORS[dayIndex % DAY_COLORS.length];
        const forecast = weatherMap?.get(day.date);

        return (
          <div key={dayIndex} className="space-y-3">
            {/* Day header */}
            <button
              type="button"
              onClick={() => onDayChange(dayIndex)}
              className={`w-full text-left rounded-lg border p-3 transition-all ${
                isActive
                  ? "ring-2 shadow-sm"
                  : "hover:shadow-sm"
              }`}
              style={
                isActive
                  ? ({
                      borderColor: dayColor,
                      "--tw-ring-color": dayColor,
                    } as React.CSSProperties)
                  : undefined
              }
            >
              <div className="flex items-center gap-2">
                <div
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                  style={{ backgroundColor: dayColor }}
                >
                  {day.dayNumber}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-semibold truncate">
                      {day.title}
                    </h3>
                    {forecast && <WeatherBadge forecast={forecast} />}
                  </div>
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    {day.date} · {day.activities.length} activit
                    {day.activities.length !== 1 ? "ies" : "y"}
                    {day.estimatedDayBudget && (
                      <span> · {day.estimatedDayBudget}</span>
                    )}
                    {forecast?.isRainy && (
                      <span className="text-amber-600 ml-1">· Rain expected</span>
                    )}
                  </p>
                </div>
              </div>
            </button>

            {/* Activity cards */}
            <div
              className={`space-y-2 pl-4 border-l-2 ml-3 ${
                isActive ? "" : "opacity-60"
              }`}
              style={{ borderColor: dayColor }}
            >
              {day.activities.map((activity, actIndex) => (
                <ActivityCard
                  key={actIndex}
                  activity={activity}
                  dayIndex={dayIndex}
                  activityIndex={actIndex}
                  dayDate={day.date}
                  location={itinerary.resolvedLocation}
                  onSwap={onSwap}
                  onReplace={onReplace}
                  onDelete={onDelete}
                  readOnly={readOnly}
                  highlightSwap={forecast?.isRainy ?? false}
                  isLastActivity={day.activities.length <= 1}
                  isSimHighlighted={highlightedDayIndex === dayIndex && highlightedActivityIndex === actIndex}
                />
              ))}
              {!readOnly && onAdd && (
                <AddActivityButton
                  dayIndex={dayIndex}
                  existingActivities={day.activities}
                  location={itinerary.resolvedLocation}
                  date={day.date}
                  onAdd={onAdd}
                />
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
