import express from "express";
import cookieParser from "cookie-parser";
import session from "express-session";
import { config, isProduction } from "./config.js";
import { corsMiddleware } from "./middleware/cors.js";
import { errorHandler } from "./middleware/error-handler.js";
import { tripsRouter } from "./routes/trips.routes.js";
import { authRouter } from "./routes/auth.routes.js";
import { itineraryRouter } from "./routes/itinerary.routes.js";
import { passport } from "./passport.js";

const app = express();

app.set("trust proxy", 1);
app.use(corsMiddleware);
app.use(cookieParser());
app.use(express.json({ limit: "2mb" }));

app.use(
  session({
    name: "stp.sid",
    secret: config.authSecret,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: "lax",
      secure: isProduction,
      maxAge: 30 * 24 * 60 * 60 * 1000,
    },
  })
);
app.use(passport.initialize());
app.use(passport.session());

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, env: config.nodeEnv });
});

app.use("/api/auth", authRouter);
app.use("/api/trips", tripsRouter);
app.use("/api", itineraryRouter);

app.use(errorHandler);

app.listen(config.port, () => {
  console.log(`[server] listening on http://localhost:${config.port}`);
  console.log(`[server] client origin: ${config.clientUrl}`);
});
