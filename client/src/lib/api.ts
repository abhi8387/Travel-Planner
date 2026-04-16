import axios from "axios";
import type { Activity, Itinerary, SavedTrip, TripInput } from "@/types";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? "http://localhost:3001",
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

// ─── Auth ───────────────────────────────────────────────────────────────────

export interface AuthUser {
  id: string;
  email: string;
  name: string | null;
  image: string | null;
}

export async function fetchMe(): Promise<AuthUser | null> {
  try {
    const { data } = await api.get<{ user: AuthUser | null }>("/api/auth/me");
    return data.user;
  } catch {
    return null;
  }
}

export async function logoutApi(): Promise<void> {
  await api.post("/api/auth/logout");
}

export function getGoogleSignInUrl(): string {
  return `${api.defaults.baseURL}/api/auth/google`;
}

// ─── Itinerary + Activities ─────────────────────────────────────────────────

type SuccessResponse<T> = { success: true } & T;
type ErrorResponse = { success: false; error: string };

export async function generateItinerary(
  input: TripInput
): Promise<SuccessResponse<{ itinerary: Itinerary }> | ErrorResponse> {
  try {
    const { data } = await api.post("/api/itinerary/generate", input);
    return data;
  } catch (err) {
    return extractError(err);
  }
}

export async function regenerateActivity(input: {
  currentActivity: Activity;
  location: string;
  date: string;
}): Promise<SuccessResponse<{ activity: Activity }> | ErrorResponse> {
  try {
    const { data } = await api.post("/api/activity/regenerate", input);
    return data;
  } catch (err) {
    return extractError(err);
  }
}

export async function generateNewActivity(input: {
  existingActivityNames: string[];
  location: string;
  date: string;
  timeSlot: string;
}): Promise<SuccessResponse<{ activity: Activity }> | ErrorResponse> {
  try {
    const { data } = await api.post("/api/activity/generate-new", input);
    return data;
  } catch (err) {
    return extractError(err);
  }
}

export async function generateCustomActivity(input: {
  placeName: string;
  location: string;
  date: string;
  timeSlot: string;
}): Promise<SuccessResponse<{ activity: Activity }> | ErrorResponse> {
  try {
    const { data } = await api.post("/api/activity/generate-custom", input);
    return data;
  } catch (err) {
    return extractError(err);
  }
}

// ─── Trips ──────────────────────────────────────────────────────────────────

export async function saveTrip(
  itinerary: Itinerary
): Promise<{ success: true; tripId: string } | { success: false; error: string }> {
  try {
    const { data } = await api.post<{ tripId: string }>("/api/trips", { itinerary });
    return { success: true, tripId: data.tripId };
  } catch (err) {
    const e = extractError(err);
    return { success: false, error: e.error };
  }
}

export async function fetchUserTrips(): Promise<SavedTrip[]> {
  try {
    const { data } = await api.get<SavedTrip[]>("/api/trips");
    return data;
  } catch {
    return [];
  }
}

export async function fetchTripById(
  id: string
): Promise<{ trip: SavedTrip; isOwner: boolean } | null> {
  try {
    const { data } = await api.get<{ trip: SavedTrip; isOwner: boolean }>(
      `/api/trips/${id}`
    );
    return data;
  } catch {
    return null;
  }
}

export async function deleteTrip(
  id: string
): Promise<{ success: boolean; error?: string }> {
  try {
    await api.delete(`/api/trips/${id}`);
    return { success: true };
  } catch (err) {
    const e = extractError(err);
    return { success: false, error: e.error };
  }
}

function extractError(err: unknown): ErrorResponse {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data;
    if (data && typeof data.error === "string") {
      return { success: false, error: data.error };
    }
    return { success: false, error: err.message };
  }
  return { success: false, error: "An unexpected error occurred." };
}
