import { Router } from "express";
import { passport } from "../passport.js";
import { config } from "../config.js";
import { getMe, logout } from "../controllers/auth.controller.js";
import { requireAuth } from "../middleware/auth.js";

export const authRouter = Router();

authRouter.get(
  "/google",
  passport.authenticate("google", { scope: ["profile", "email"] })
);

authRouter.get(
  "/google/callback",
  passport.authenticate("google", {
    failureRedirect: `${config.clientUrl}/?auth=failed`,
  }),
  (_req, res) => {
    res.redirect(`${config.clientUrl}/auth/callback`);
  }
);

authRouter.get("/me", getMe);
authRouter.post("/logout", requireAuth, logout);
