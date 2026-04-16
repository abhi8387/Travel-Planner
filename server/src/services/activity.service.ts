import { GoogleGenerativeAI } from "@google/generative-ai";
import { config } from "../config.js";
import { activityResponseSchema } from "./gemini.service.js";
import type { Activity } from "../types/index.js";

export interface RegenerateInput {
  currentActivity: Activity;
  location: string;
  date: string;
}

export interface AddActivityInput {
  existingActivityNames: string[];
  location: string;
  date: string;
  timeSlot: string;
}

export interface CustomActivityInput {
  placeName: string;
  location: string;
  date: string;
  timeSlot: string;
}

type ActivityResult =
  | { success: true; activity: Activity }
  | { success: false; error: string };

function normalizeActivity(activity: Activity, preserveTravelTime: string | null): Activity {
  activity.travelTimeToNext = preserveTravelTime;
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
  return activity;
}

function handleError(err: unknown, fallback: string): ActivityResult {
  console.error("[activity]", err);
  if (err instanceof Error) {
    if (err.message.includes("RESOURCE_EXHAUSTED") || err.message.includes("429")) {
      return { success: false, error: "Rate limit reached. Please wait and try again." };
    }
  }
  return { success: false, error: fallback };
}

export async function regenerateActivity(input: RegenerateInput): Promise<ActivityResult> {
  try {
    const genAI = new GoogleGenerativeAI(config.geminiApiKey);
    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
      systemInstruction: `You are an expert travel planner. Generate ONE alternative activity to replace the given activity. The replacement must:
- Be in the same city/area: ${input.location}
- Fit the same time slot: ${input.currentActivity.time}
- Be a DIFFERENT activity from "${input.currentActivity.name}"
- Use accurate real-world GPS coordinates (3+ decimal places)
- Include a costEstimate ("$", "$$", or "$$$")
- Include a "whyThisPlace" field: 1-2 sentence compelling reason for this recommendation
- Include a "crowdPrediction" field: "Low", "Medium", or "High" based on location and time
- Include "nearbyRestaurants": 1-2 real restaurants within walking distance (empty array if the activity IS a restaurant). Each with name, cuisine, costEstimate, latitude, longitude.
- If the activity is outdoor (isOutdoor: true), provide a backupIndoorActivity with its own coordinates, whyThisPlace, crowdPrediction, and empty nearbyRestaurants. If indoor, set backupIndoorActivity to null.
- Set travelTimeToNext to ${input.currentActivity.travelTimeToNext ? `"${input.currentActivity.travelTimeToNext}"` : "null"} to preserve the schedule.
- Only suggest REAL places that actually exist.`,
      generationConfig: {
        responseMimeType: "application/json",
        responseSchema: activityResponseSchema,
        temperature: 0.9,
      },
    });

    const result = await model.generateContent(
      `Generate one alternative activity in ${input.location} on ${input.date} for the time slot ${input.currentActivity.time}. The current activity is "${input.currentActivity.name}" (${input.currentActivity.category}). Suggest something different but equally interesting.`
    );

    const activity = JSON.parse(result.response.text()) as Activity;
    return {
      success: true,
      activity: normalizeActivity(activity, input.currentActivity.travelTimeToNext ?? null),
    };
  } catch (err) {
    return handleError(err, "Failed to regenerate activity. Please try again.");
  }
}

export async function generateNewActivity(input: AddActivityInput): Promise<ActivityResult> {
  try {
    const genAI = new GoogleGenerativeAI(config.geminiApiKey);
    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
      systemInstruction: `You are an expert travel planner. Generate ONE new activity for a trip. The activity must:
- Be in the city/area: ${input.location}
- Fit the time slot: ${input.timeSlot}
- Be DIFFERENT from these existing activities: ${input.existingActivityNames.map((n) => `"${n}"`).join(", ")}
- Use accurate real-world GPS coordinates (3+ decimal places)
- Include a costEstimate ("$", "$$", or "$$$")
- Include a "whyThisPlace" field: 1-2 sentence compelling reason for this recommendation
- Include a "crowdPrediction" field: "Low", "Medium", or "High" based on location and time
- Include "nearbyRestaurants": 1-2 real restaurants within walking distance (empty array if the activity IS a restaurant). Each with name, cuisine, costEstimate, latitude, longitude.
- If the activity is outdoor (isOutdoor: true), provide a backupIndoorActivity with its own coordinates, whyThisPlace, crowdPrediction, and empty nearbyRestaurants. If indoor, set backupIndoorActivity to null.
- Set travelTimeToNext to null.
- Only suggest REAL places that actually exist.`,
      generationConfig: {
        responseMimeType: "application/json",
        responseSchema: activityResponseSchema,
        temperature: 0.9,
      },
    });

    const result = await model.generateContent(
      `Suggest one interesting activity in ${input.location} on ${input.date} for the time slot ${input.timeSlot}. It should be something unique and worth visiting.`
    );

    const activity = JSON.parse(result.response.text()) as Activity;
    return { success: true, activity: normalizeActivity(activity, null) };
  } catch (err) {
    return handleError(err, "Failed to generate activity. Please try again.");
  }
}

export async function generateCustomActivity(input: CustomActivityInput): Promise<ActivityResult> {
  try {
    const genAI = new GoogleGenerativeAI(config.geminiApiKey);
    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
      systemInstruction: `You are an expert travel planner. The user wants to add a SPECIFIC place to their itinerary. Generate a complete activity entry for the place they specified. The activity must:
- Use the EXACT place name the user provided: "${input.placeName}"
- Be located in or near: ${input.location}
- Fit the time slot: ${input.timeSlot}
- Use accurate real-world GPS coordinates (3+ decimal places) for this specific place
- Include a costEstimate ("$", "$$", or "$$$")
- Include a "whyThisPlace" field: 1-2 sentence description of what makes this place special
- Include a "crowdPrediction" field: "Low", "Medium", or "High"
- Include "nearbyRestaurants": 1-2 real restaurants within walking distance (empty array if the place IS a restaurant). Each with name, cuisine, costEstimate, latitude, longitude.
- If the activity is outdoor (isOutdoor: true), provide a backupIndoorActivity with its own coordinates, whyThisPlace, crowdPrediction, and empty nearbyRestaurants. If indoor, set backupIndoorActivity to null.
- Set travelTimeToNext to null.
- Only use REAL coordinates for this actual place.`,
      generationConfig: {
        responseMimeType: "application/json",
        responseSchema: activityResponseSchema,
        temperature: 0.3,
      },
    });

    const result = await model.generateContent(
      `Generate a complete activity entry for "${input.placeName}" in ${input.location} on ${input.date} for the time slot ${input.timeSlot}. Use the real coordinates and details for this specific place.`
    );

    const activity = JSON.parse(result.response.text()) as Activity;
    return { success: true, activity: normalizeActivity(activity, null) };
  } catch (err) {
    return handleError(err, "Failed to add place. Please try again.");
  }
}
