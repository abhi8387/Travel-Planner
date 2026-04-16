import type { Request, Response } from "express";
import {
  saveTripForUser,
  getTripsForUser,
  getTripById,
  deleteTripForUser,
} from "../services/supabase.service.js";
import type { Itinerary } from "../types/index.js";

export async function listTrips(req: Request, res: Response) {
  const user = req.user!;
  const trips = await getTripsForUser(user.id);
  res.json(trips);
}

export async function createTrip(req: Request, res: Response) {
  const user = req.user!;
  const itinerary = req.body?.itinerary as Itinerary | undefined;
  if (!itinerary || !itinerary.days || !Array.isArray(itinerary.days)) {
    res.status(400).json({ error: "Invalid itinerary payload." });
    return;
  }

  const result = await saveTripForUser(user.id, itinerary);
  if (!result.success) {
    res.status(500).json({ error: result.error });
    return;
  }
  res.json({ tripId: result.tripId });
}

export async function getTrip(req: Request, res: Response) {
  const { id } = req.params;
  const trip = await getTripById(id);
  if (!trip) {
    res.status(404).json({ error: "Trip not found." });
    return;
  }

  const isOwner = !!req.user && req.user.id === trip.user_id;
  res.json({ trip, isOwner });
}

export async function deleteTrip(req: Request, res: Response) {
  const user = req.user!;
  const { id } = req.params;
  const result = await deleteTripForUser(id, user.id);
  if (!result.success) {
    res.status(500).json({ error: result.error });
    return;
  }
  res.json({ success: true });
}
