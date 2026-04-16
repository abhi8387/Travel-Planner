import { Router } from "express";
import {
  generateItineraryHandler,
  regenerateActivityHandler,
  generateNewActivityHandler,
  generateCustomActivityHandler,
} from "../controllers/itinerary.controller.js";

export const itineraryRouter = Router();

itineraryRouter.post("/itinerary/generate", generateItineraryHandler);
itineraryRouter.post("/activity/regenerate", regenerateActivityHandler);
itineraryRouter.post("/activity/generate-new", generateNewActivityHandler);
itineraryRouter.post("/activity/generate-custom", generateCustomActivityHandler);
