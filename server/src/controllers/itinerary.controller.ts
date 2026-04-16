import type { Request, Response } from "express";
import { callGemini } from "../services/gemini.service.js";
import {
  regenerateActivity,
  generateNewActivity,
  generateCustomActivity,
} from "../services/activity.service.js";
import type { Itinerary, TripInput } from "../types/index.js";

function validateItinerary(data: unknown): data is Itinerary {
  if (typeof data !== "object" || data === null) return false;
  const obj = data as Record<string, unknown>;
  if (typeof obj.destination !== "string") return false;
  if (typeof obj.resolvedLocation !== "string") return false;
  if (typeof obj.startDate !== "string") return false;
  if (typeof obj.endDate !== "string") return false;
  if (typeof obj.pacing !== "string") return false;
  if (!Array.isArray(obj.days) || obj.days.length === 0) return false;
  for (const day of obj.days) {
    if (typeof day !== "object" || day === null) return false;
    const d = day as Record<string, unknown>;
    if (typeof d.dayNumber !== "number") return false;
    if (typeof d.date !== "string") return false;
    if (typeof d.title !== "string") return false;
    if (!Array.isArray(d.activities) || d.activities.length === 0) return false;
    for (const act of d.activities) {
      if (typeof act !== "object" || act === null) return false;
      const a = act as Record<string, unknown>;
      if (typeof a.name !== "string") return false;
      if (typeof a.description !== "string") return false;
      if (typeof a.time !== "string") return false;
      if (typeof a.category !== "string") return false;
      if (typeof a.isOutdoor !== "boolean") return false;
      if (typeof a.latitude !== "number") return false;
      if (typeof a.longitude !== "number") return false;
      if (typeof a.costEstimate !== "string") return false;
    }
  }
  return true;
}

export async function generateItineraryHandler(req: Request, res: Response) {
  const input = req.body as TripInput;
  if (!input?.destination || !input?.startDate || !input?.endDate || !input?.pacing) {
    res.status(400).json({ success: false, error: "Missing required trip input fields." });
    return;
  }

  try {
    const data = await callGemini(input);

    if (!validateItinerary(data)) {
      res.status(502).json({
        success: false,
        error: "The AI returned an unexpected response format. Please try again.",
      });
      return;
    }

    for (const day of data.days) {
      day.estimatedDayBudget = day.estimatedDayBudget ?? "";
      for (const activity of day.activities) {
        activity.travelTimeToNext = activity.travelTimeToNext ?? null;
        activity.whyThisPlace = activity.whyThisPlace ?? "";
        activity.crowdPrediction = activity.crowdPrediction ?? "Medium";
        activity.nearbyRestaurants = activity.nearbyRestaurants ?? [];
        if (activity.backupIndoorActivity) {
          activity.backupIndoorActivity = {
            ...activity.backupIndoorActivity,
            travelTimeToNext: null,
            backupIndoorActivity: null,
            nearbyRestaurants: [],
          };
        } else {
          activity.backupIndoorActivity = null;
        }
      }
    }
    data.estimatedTotalBudget = data.estimatedTotalBudget ?? "";

    res.json({ success: true, itinerary: data });
  } catch (error) {
    console.error("[itinerary] generation failed:", error);

    if (error instanceof Error) {
      if (
        error.message.includes("GEMINI_API_KEY") ||
        error.message.includes("End date") ||
        error.message.includes("Trip duration")
      ) {
        res.status(400).json({ success: false, error: error.message });
        return;
      }
      if (error.message.includes("API_KEY_INVALID")) {
        res.status(500).json({
          success: false,
          error: "Invalid API key. Please check your GEMINI_API_KEY configuration.",
        });
        return;
      }
      if (error.message.includes("RESOURCE_EXHAUSTED") || error.message.includes("429")) {
        res.status(429).json({
          success: false,
          error: "API rate limit reached. Please wait a moment and try again.",
        });
        return;
      }
    }

    res.status(500).json({
      success: false,
      error: "Failed to generate itinerary. Please check your connection and try again.",
    });
  }
}

export async function regenerateActivityHandler(req: Request, res: Response) {
  const result = await regenerateActivity(req.body);
  res.status(result.success ? 200 : 500).json(result);
}

export async function generateNewActivityHandler(req: Request, res: Response) {
  const result = await generateNewActivity(req.body);
  res.status(result.success ? 200 : 500).json(result);
}

export async function generateCustomActivityHandler(req: Request, res: Response) {
  const result = await generateCustomActivity(req.body);
  res.status(result.success ? 200 : 500).json(result);
}
