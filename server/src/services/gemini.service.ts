import {
  GoogleGenerativeAI,
  SchemaType,
  type ResponseSchema,
} from "@google/generative-ai";
import { config } from "../config.js";
import type { TripInput, Pacing } from "../types/index.js";

const PACING_LIMITS: Record<Pacing, { min: number; max: number }> = {
  relaxed: { min: 1, max: 2 },
  moderate: { min: 3, max: 4 },
  packed: { min: 5, max: 7 },
};

function computeTripDays(startDate: string, endDate: string): number {
  const start = new Date(startDate);
  const end = new Date(endDate);
  return Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
}

function generateDatesArray(startDate: string, numDays: number): string[] {
  const dates: string[] = [];
  const start = new Date(startDate);
  for (let i = 0; i < numDays; i++) {
    const d = new Date(start);
    d.setDate(d.getDate() + i);
    dates.push(d.toISOString().split("T")[0]);
  }
  return dates;
}

function buildSystemPrompt(input: TripInput, numDays: number): string {
  const { min, max } = PACING_LIMITS[input.pacing];
  const dates = generateDatesArray(input.startDate, numDays);

  return `You are an expert travel planner with encyclopedic knowledge of world geography. Generate a detailed day-by-day travel itinerary as structured JSON.

## DESTINATION RULES
- The user wants to visit: "${input.destination}"
- Trip dates: ${input.startDate} to ${input.endDate} (${numDays} day${numDays !== 1 ? "s" : ""})
- IMPORTANT: If the destination is a country (not a city) AND the trip is 2 days or fewer, you MUST focus the entire itinerary on the capital city of that country. Set "resolvedLocation" to the capital city name. Otherwise, set "resolvedLocation" to the most specific location you are planning for.

## PACING RULES
- Pacing level: ${input.pacing}
- Each day MUST contain between ${min} and ${max} activities. No more, no less.

## PREFERENCE RULES
- The user prefers these types of activities: ${input.preferences.join(", ")}
- Prioritize activities matching these preferences. You may include a small number of other essential activities (e.g., iconic landmarks) but the majority should align with the stated preferences.

## GEOGRAPHIC CLUSTERING & DINING PLACEMENT
- For each day, cluster activities that are geographically close to each other to minimize travel time.
- Order activities logically within a day (morning → afternoon → evening).
- Do NOT scatter activities across distant parts of the city on the same day.
- Place dining activities (restaurants, cafes) near the preceding or following activity — travelers should not need to cross the city for a meal.
- Provide a realistic "travelTimeToNext" for each activity except the last one of the day (set to null). Examples: "5 min walk", "15 min walk", "10 min by metro", "20 min by taxi".

## COORDINATES RULES (CRITICAL)
- For EVERY activity (including backup indoor activities and nearby restaurants), you MUST provide accurate "latitude" and "longitude" as decimal numbers.
- Use the real-world GPS coordinates of the actual venue/location. For example, the Eiffel Tower is latitude 48.8584, longitude 2.2945.
- Coordinates must be accurate to at least 3 decimal places.
- Do NOT use placeholder or approximate city-center coordinates. Each activity must have its own specific location.
- CRITICAL RULE FOR COORDINATES: You MUST provide highly accurate, real-world latitude and longitude coordinates. Do not hallucinate or estimate. Ensure pins are placed directly on the landmass or building of the activity, NEVER in bodies of water unless the activity is specifically a boat tour or water sport.

## COST ESTIMATE RULES
- For every activity, provide a "costEstimate" field:
  - "$" = free or under $15 (parks, free museums, street food, walking tours)
  - "$$" = $15-$50 (paid museums, mid-range restaurants, guided tours)
  - "$$$" = over $50 (fine dining, premium experiences, luxury tours)

## WHY THIS PLACE RULES
- For every activity, provide a "whyThisPlace" field: a 1-2 sentence compelling reason why a traveler should visit this specific place. Focus on what makes it unique, memorable, or unmissable. Be specific — mention signature dishes, famous exhibits, architectural details, or hidden-gem qualities. Do NOT be generic.

## CROWD PREDICTION RULES
- For every activity, provide a "crowdPrediction" field with one of: "Low", "Medium", "High".
- Estimate crowd levels based on: location popularity, time of day (morning = lower, midday = higher), day of week, and whether it's a major tourist attraction or a local spot.
- Tourist hotspots at peak hours = "High". Off-the-beaten-path spots or early morning visits = "Low".

## NEARBY RESTAURANTS RULES
- For every NON-restaurant activity, provide a "nearbyRestaurants" array with 1-2 real restaurants within walking distance (under 10 minutes).
- Each restaurant must include: "name" (real venue name), "cuisine" (e.g., "Italian", "Japanese", "Local street food"), "costEstimate" ("$", "$$", or "$$$"), "latitude", and "longitude".
- Only suggest REAL restaurants that actually exist. Do NOT invent fictional restaurants.
- For restaurant activities themselves, set "nearbyRestaurants" to an empty array [].

## BUDGET ESTIMATION RULES
- For each day, provide an "estimatedDayBudget" field as a USD range string (e.g., "$30 - $60", "$80 - $120").
- Calculate it by summing the approximate costs of all activities in that day.
- At the itinerary level, provide an "estimatedTotalBudget" field as a USD range string (e.g., "$250 - $400") by summing all day budgets.
- These are per-person estimates for activity costs only (exclude accommodation and flights).

## BACKUP INDOOR ACTIVITY RULES
- For EVERY activity where "isOutdoor" is true, you MUST provide a "backupIndoorActivity" — an alternative indoor activity nearby that could replace it in case of bad weather.
- The backup must be a real, well-known place. Do NOT invent fictional places.
- The backup MUST also include accurate latitude, longitude, costEstimate, whyThisPlace, crowdPrediction, and travelTimeToNext (set to null for backups). Set nearbyRestaurants to [] for backups.
- For activities where "isOutdoor" is false, set "backupIndoorActivity" to null.

## OUTPUT FORMAT
- Return a JSON object with exactly these fields:
  - "destination": the original user destination string
  - "resolvedLocation": the actual city/area you planned for (see destination rules)
  - "startDate": "${input.startDate}"
  - "endDate": "${input.endDate}"
  - "pacing": "${input.pacing}"
  - "estimatedTotalBudget": USD range string (e.g., "$250 - $400")
  - "days": array of ${numDays} day objects

- Each day object:
  - "dayNumber": sequential number starting at 1
  - "date": "${dates.join('", "')}" (one per day, in order)
  - "title": a short creative title for the day (e.g., "Historic Quarter & River Walk")
  - "estimatedDayBudget": USD range string (e.g., "$45 - $80")
  - "activities": array of ${min}-${max} activity objects

- Each activity object:
  - "name": name of the place/activity
  - "description": 1-2 sentences about why it's worth visiting
  - "time": time range (e.g., "09:00 AM - 11:00 AM")
  - "category": one of: museum, restaurant, park, landmark, market, nightlife, adventure, shopping, cultural, nature
  - "isOutdoor": boolean
  - "latitude": decimal number (e.g., 48.8584)
  - "longitude": decimal number (e.g., 2.2945)
  - "costEstimate": one of "$", "$$", "$$$"
  - "whyThisPlace": 1-2 sentence compelling reason
  - "crowdPrediction": one of "Low", "Medium", "High"
  - "nearbyRestaurants": array of 0-2 restaurant objects (empty for restaurant activities)
  - "travelTimeToNext": string (e.g., "15 min walk") or null for the last activity of the day
  - "backupIndoorActivity": either null (if isOutdoor is false) or an activity object with the same fields EXCEPT its own backupIndoorActivity is always null, travelTimeToNext is always null, and nearbyRestaurants is always []

## CRITICAL CONSTRAINTS
- Only suggest REAL places that actually exist. Never invent fictional venues.
- Coordinates MUST be accurate real-world GPS positions for each specific venue.
- Times should be realistic and not overlap within the same day.
- Each activity should have a reasonable duration (1-3 hours).`;
}

const nearbyRestaurantSchema: ResponseSchema = {
  type: SchemaType.OBJECT,
  properties: {
    name: { type: SchemaType.STRING },
    cuisine: { type: SchemaType.STRING },
    costEstimate: { type: SchemaType.STRING },
    latitude: { type: SchemaType.NUMBER },
    longitude: { type: SchemaType.NUMBER },
  },
  required: ["name", "cuisine", "costEstimate", "latitude", "longitude"],
};

const backupActivitySchema: ResponseSchema = {
  type: SchemaType.OBJECT,
  properties: {
    name: { type: SchemaType.STRING },
    description: { type: SchemaType.STRING },
    time: { type: SchemaType.STRING },
    category: { type: SchemaType.STRING },
    isOutdoor: { type: SchemaType.BOOLEAN },
    latitude: { type: SchemaType.NUMBER },
    longitude: { type: SchemaType.NUMBER },
    costEstimate: { type: SchemaType.STRING },
    travelTimeToNext: { type: SchemaType.STRING, nullable: true },
    whyThisPlace: { type: SchemaType.STRING },
    crowdPrediction: { type: SchemaType.STRING },
    nearbyRestaurants: {
      type: SchemaType.ARRAY,
      items: nearbyRestaurantSchema,
    },
  },
  required: [
    "name",
    "description",
    "time",
    "category",
    "isOutdoor",
    "latitude",
    "longitude",
    "costEstimate",
    "whyThisPlace",
    "crowdPrediction",
  ],
};

export const activityResponseSchema: ResponseSchema = {
  type: SchemaType.OBJECT,
  properties: {
    name: { type: SchemaType.STRING },
    description: { type: SchemaType.STRING },
    time: { type: SchemaType.STRING },
    category: { type: SchemaType.STRING },
    isOutdoor: { type: SchemaType.BOOLEAN },
    latitude: { type: SchemaType.NUMBER },
    longitude: { type: SchemaType.NUMBER },
    costEstimate: { type: SchemaType.STRING },
    travelTimeToNext: { type: SchemaType.STRING, nullable: true },
    whyThisPlace: { type: SchemaType.STRING },
    crowdPrediction: { type: SchemaType.STRING },
    nearbyRestaurants: {
      type: SchemaType.ARRAY,
      items: nearbyRestaurantSchema,
    },
    backupIndoorActivity: {
      type: SchemaType.OBJECT,
      nullable: true,
      properties: backupActivitySchema.properties,
      required: backupActivitySchema.required,
    },
  },
  required: [
    "name",
    "description",
    "time",
    "category",
    "isOutdoor",
    "latitude",
    "longitude",
    "costEstimate",
    "whyThisPlace",
    "crowdPrediction",
    "nearbyRestaurants",
    "backupIndoorActivity",
  ],
};

const itinerarySchema: ResponseSchema = {
  type: SchemaType.OBJECT,
  properties: {
    destination: { type: SchemaType.STRING },
    resolvedLocation: { type: SchemaType.STRING },
    startDate: { type: SchemaType.STRING },
    endDate: { type: SchemaType.STRING },
    pacing: { type: SchemaType.STRING },
    estimatedTotalBudget: { type: SchemaType.STRING },
    days: {
      type: SchemaType.ARRAY,
      items: {
        type: SchemaType.OBJECT,
        properties: {
          dayNumber: { type: SchemaType.INTEGER },
          date: { type: SchemaType.STRING },
          title: { type: SchemaType.STRING },
          estimatedDayBudget: { type: SchemaType.STRING },
          activities: {
            type: SchemaType.ARRAY,
            items: activityResponseSchema,
          },
        },
        required: ["dayNumber", "date", "title", "estimatedDayBudget", "activities"],
      },
    },
  },
  required: [
    "destination",
    "resolvedLocation",
    "startDate",
    "endDate",
    "pacing",
    "estimatedTotalBudget",
    "days",
  ],
};

export async function callGemini(input: TripInput) {
  const apiKey = config.geminiApiKey;
  if (!apiKey || apiKey === "your_gemini_api_key_here") {
    throw new Error("GEMINI_API_KEY is not configured.");
  }

  const numDays = computeTripDays(input.startDate, input.endDate);
  if (numDays < 1) {
    throw new Error("End date must be on or after the start date.");
  }
  if (numDays > 14) {
    throw new Error("Trip duration cannot exceed 14 days. Please select a shorter range.");
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({
    model: "gemini-2.5-flash",
    systemInstruction: buildSystemPrompt(input, numDays),
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema: itinerarySchema,
      temperature: 0.7,
    },
  });

  const result = await model.generateContent(
    `Generate a ${numDays}-day travel itinerary for ${input.destination} from ${input.startDate} to ${input.endDate}. Pacing: ${input.pacing}. Preferences: ${input.preferences.join(", ")}.`
  );

  const text = result.response.text();
  return JSON.parse(text);
}
