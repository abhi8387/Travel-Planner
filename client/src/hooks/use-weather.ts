"use client";

import { useEffect, useState } from "react";
import type { DayForecast } from "@/lib/weather";

/**
 * Client-side hook to fetch 5-day weather forecast for trip coordinates.
 * Returns a Map keyed by date string (YYYY-MM-DD).
 */
export function useWeather(latitude: number, longitude: number) {
  const [forecasts, setForecasts] = useState<Map<string, DayForecast>>(new Map());

  useEffect(() => {
    const apiKey = import.meta.env.VITE_OPENWEATHER_API_KEY;
    if (!apiKey) return;

    const url = `https://api.openweathermap.org/data/2.5/forecast?lat=${latitude}&lon=${longitude}&units=metric&appid=${apiKey}`;

    fetch(url)
      .then((res) => {
        if (!res.ok) return null;
        return res.json();
      })
      .then((data) => {
        if (!data?.list) return;

        const byDate = new Map<
          string,
          { temps: number[]; icons: string[]; descriptions: string[]; weatherIds: number[] }
        >();

        for (const item of data.list) {
          const date = new Date(item.dt * 1000).toISOString().split("T")[0];
          const entry = byDate.get(date) ?? { temps: [], icons: [], descriptions: [], weatherIds: [] };
          entry.temps.push(item.main.temp_min, item.main.temp_max);
          entry.icons.push(item.weather[0].icon);
          entry.descriptions.push(item.weather[0].description);
          entry.weatherIds.push(item.weather[0].id);
          byDate.set(date, entry);
        }

        const map = new Map<string, DayForecast>();
        for (const [date, entry] of byDate) {
          const isRainy = entry.weatherIds.some((id: number) => id < 600);
          const midIndex = Math.min(Math.floor(entry.icons.length / 2), entry.icons.length - 1);
          map.set(date, {
            date,
            tempMin: Math.round(Math.min(...entry.temps)),
            tempMax: Math.round(Math.max(...entry.temps)),
            icon: entry.icons[midIndex],
            description: entry.descriptions[midIndex],
            isRainy,
          });
        }

        setForecasts(map);
      })
      .catch(() => {
        // Silently fail — weather is a nice-to-have
      });
  }, [latitude, longitude]);

  return forecasts;
}
