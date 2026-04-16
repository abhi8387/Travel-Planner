import { createClient } from "@supabase/supabase-js";
import { config } from "../config.js";
import type { Itinerary, SavedTrip } from "../types/index.js";

export const supabase = createClient(config.supabaseUrl, config.supabaseAnonKey);

export interface OAuthProfile {
  email: string;
  name: string | null;
  image: string | null;
}

export async function resolveUserIdByEmail(profile: OAuthProfile): Promise<string | null> {
  const { data: existing } = await supabase
    .from("users")
    .select("id")
    .eq("email", profile.email)
    .single();

  if (existing) {
    await supabase
      .from("users")
      .update({ name: profile.name, image: profile.image })
      .eq("id", existing.id);
    return existing.id as string;
  }

  const { data: newUser, error } = await supabase
    .from("users")
    .insert({
      email: profile.email,
      name: profile.name,
      image: profile.image,
    })
    .select("id")
    .single();

  if (error || !newUser) {
    console.error("[supabase] failed to create user:", error);
    return null;
  }

  return newUser.id as string;
}

export async function findUserById(id: string): Promise<{ id: string; email: string; name: string | null; image: string | null } | null> {
  const { data, error } = await supabase
    .from("users")
    .select("id, email, name, image")
    .eq("id", id)
    .single();

  if (error || !data) return null;
  return data;
}

export async function saveTripForUser(
  userId: string,
  itinerary: Itinerary
): Promise<{ success: true; tripId: string } | { success: false; error: string }> {
  const { data, error } = await supabase
    .from("trips")
    .insert({
      user_id: userId,
      destination: itinerary.destination,
      resolved_location: itinerary.resolvedLocation,
      start_date: itinerary.startDate,
      end_date: itinerary.endDate,
      pacing: itinerary.pacing,
      itinerary,
    })
    .select("id")
    .single();

  if (error || !data) {
    console.error("[supabase] saveTripForUser failed:", error);
    return { success: false, error: "Failed to save trip." };
  }

  return { success: true, tripId: data.id as string };
}

export async function getTripsForUser(userId: string): Promise<SavedTrip[]> {
  const { data, error } = await supabase
    .from("trips")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("[supabase] getTripsForUser failed:", error);
    return [];
  }

  return (data as SavedTrip[]) ?? [];
}

export async function getTripById(tripId: string): Promise<SavedTrip | null> {
  const { data, error } = await supabase
    .from("trips")
    .select("*")
    .eq("id", tripId)
    .single();

  if (error || !data) return null;
  return data as SavedTrip;
}

export async function deleteTripForUser(
  tripId: string,
  userId: string
): Promise<{ success: boolean; error?: string }> {
  const { error } = await supabase
    .from("trips")
    .delete()
    .eq("id", tripId)
    .eq("user_id", userId);

  if (error) {
    console.error("[supabase] deleteTripForUser failed:", error);
    return { success: false, error: "Failed to delete trip." };
  }
  return { success: true };
}
