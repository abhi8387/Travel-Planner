import axios from "axios";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? "http://localhost:3001",
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

// ─── Auth ───────────────────────────────────────────────────────────────────

export async function fetchMe() {
  try {
    const { data } = await api.get("/api/auth/me");
    return data.user;
  } catch {
    return null;
  }
}

export async function logoutApi() {
  await api.post("/api/auth/logout");
}

export function getGoogleSignInUrl() {
  return `${api.defaults.baseURL}/api/auth/google`;
}

// ─── Itinerary + Activities ─────────────────────────────────────────────────

export async function generateItinerary(input) {
  try {
    const { data } = await api.post("/api/itinerary/generate", input);
    return data;
  } catch (err) {
    return extractError(err);
  }
}

export async function regenerateActivity(input) {
  try {
    const { data } = await api.post("/api/activity/regenerate", input);
    return data;
  } catch (err) {
    return extractError(err);
  }
}

export async function generateNewActivity(input) {
  try {
    const { data } = await api.post("/api/activity/generate-new", input);
    return data;
  } catch (err) {
    return extractError(err);
  }
}

export async function generateCustomActivity(input) {
  try {
    const { data } = await api.post("/api/activity/generate-custom", input);
    return data;
  } catch (err) {
    return extractError(err);
  }
}

// ─── Trips ──────────────────────────────────────────────────────────────────

export async function saveTrip(itinerary) {
  try {
    const { data } = await api.post("/api/trips", { itinerary });
    return { success: true, tripId: data.tripId };
  } catch (err) {
    const e = extractError(err);
    return { success: false, error: e.error };
  }
}

export async function fetchUserTrips() {
  try {
    const { data } = await api.get("/api/trips");
    return data;
  } catch {
    return [];
  }
}

export async function fetchTripById(id) {
  try {
    const { data } = await api.get(`/api/trips/${id}`);
    return data;
  } catch {
    return null;
  }
}

export async function deleteTrip(id) {
  try {
    await api.delete(`/api/trips/${id}`);
    return { success: true };
  } catch (err) {
    const e = extractError(err);
    return { success: false, error: e.error };
  }
}

function extractError(err) {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data;
    if (data && typeof data.error === "string") {
      return { success: false, error: data.error };
    }
    return { success: false, error: err.message };
  }
  return { success: false, error: "An unexpected error occurred." };
}
