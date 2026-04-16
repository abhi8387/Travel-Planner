import { createClient } from "@supabase/supabase-js";
import { config } from "../config.js";

export const supabase = createClient(config.supabaseUrl, config.supabaseAnonKey);

export async function resolveUserIdByEmail(profile) {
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
    return existing.id;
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

  return newUser.id;
}

export async function findUserById(id) {
  const { data, error } = await supabase
    .from("users")
    .select("id, email, name, image")
    .eq("id", id)
    .single();

  if (error || !data) return null;
  return data;
}

export async function saveTripForUser(userId, itinerary) {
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

  return { success: true, tripId: data.id };
}

export async function getTripsForUser(userId) {
  const { data, error } = await supabase
    .from("trips")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("[supabase] getTripsForUser failed:", error);
    return [];
  }

  return data ?? [];
}

export async function getTripById(tripId) {
  const { data, error } = await supabase
    .from("trips")
    .select("*")
    .eq("id", tripId)
    .single();

  if (error || !data) return null;
  return data;
}

export async function deleteTripForUser(tripId, userId) {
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
