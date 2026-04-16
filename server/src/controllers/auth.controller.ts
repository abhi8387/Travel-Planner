import type { Request, Response } from "express";
import { config } from "../config.js";

export function getMe(req: Request, res: Response) {
  if (!req.user) {
    res.json({ user: null });
    return;
  }
  res.json({ user: req.user });
}

export function logout(req: Request, res: Response) {
  req.logout((err) => {
    if (err) {
      res.status(500).json({ error: "Logout failed." });
      return;
    }
    req.session.destroy((destroyErr) => {
      if (destroyErr) {
        res.status(500).json({ error: "Session destroy failed." });
        return;
      }
      res.clearCookie("stp.sid");
      res.json({ success: true });
    });
  });
}

export function onOAuthSuccess(_req: Request, res: Response) {
  res.redirect(`${config.clientUrl}/auth/callback`);
}

export function onOAuthFailure(_req: Request, res: Response) {
  res.redirect(`${config.clientUrl}/?auth=failed`);
}
