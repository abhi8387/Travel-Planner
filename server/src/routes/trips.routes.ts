import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import {
  listTrips,
  createTrip,
  getTrip,
  deleteTrip,
} from "../controllers/trips.controller.js";

export const tripsRouter = Router();

tripsRouter.get("/", requireAuth, listTrips);
tripsRouter.post("/", requireAuth, createTrip);
tripsRouter.get("/:id", getTrip);
tripsRouter.delete("/:id", requireAuth, deleteTrip);
