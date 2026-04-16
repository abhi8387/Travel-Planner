# Smart Travel Planner

> **AI-powered travel itinerary generator** — pick a destination, dates, your preferences, and a pacing level. In about ten seconds you get a full day-by-day plan with real places, accurate GPS coordinates pinned on an interactive map, travel times between stops, weather alternates, costs, nearby restaurants, and one-click PDF or calendar export.
>
> Built on the **MERN-ish stack**: React (Vite) + Express + Node + Supabase (Postgres), with **Google Gemini 2.5 Flash** doing the itinerary generation.

---

## Table of Contents

1. [Overview](#overview)
2. [Feature Inventory](#feature-inventory)
3. [Tech Stack](#tech-stack)
4. [System Architecture](#system-architecture)
5. [Database Schema](#database-schema)
6. [Prerequisites](#prerequisites)
7. [Installation & Setup](#installation--setup)
8. [Environment Variables](#environment-variables)
9. [Running the Application](#running-the-application)
10. [Project Structure](#project-structure)
11. [REST API Reference](#rest-api-reference)
12. [TypeScript Data Models](#typescript-data-models)
13. [Authentication Flow](#authentication-flow)
14. [Itinerary Generation Pipeline](#itinerary-generation-pipeline)
15. [State Management](#state-management)
16. [Client Routing](#client-routing)
17. [Available Scripts](#available-scripts)
18. [Build & Production](#build--production)

---

## Overview

Smart Travel Planner turns a short form ("I want to go to Paris for 3 days, I like museums and food, moderate pace") into a fully fleshed-out itinerary:

- **Day-by-day timeline** with 1–7 activities per day depending on pacing
- **Real GPS coordinates** for every stop (no hallucinated places)
- **Geographic clustering** — activities on the same day are grouped to minimize travel time
- **Backup indoor alternatives** for every outdoor activity in case of rain
- **Nearby restaurants** (1–2 real venues within walking distance of each non-restaurant stop)
- **Cost estimates** per activity ($, $$, $$$) and summed per day + total
- **Crowd predictions** (Low / Medium / High) based on time of day and popularity
- **Interactive Leaflet map** with color-coded day markers and real road routing between stops
- **Weather forecast integration** that highlights rainy days and offers one-click swaps to indoor backups
- **Individual activity regeneration** — don't like one stop? Regenerate just that one with AI
- **Add custom places** — type "Eiffel Tower" and get a properly formatted activity with real coordinates
- **Trip Simulator** — play back the trip stop-by-stop on the map like a slideshow
- **PDF export** (jsPDF) and **calendar export** (.ics for Google / Outlook / Apple Calendar)
- **Save trips** to a personal dashboard with Google sign-in
- **Share trips** via URL — recipients see a read-only view
- **Local-only trips** — unauthenticated users can still generate and persist trips via `localStorage`

---

## Feature Inventory

| Feature | User-facing location | Implementation |
|---|---|---|
| Landing hero + feature grid | `/` | `HomePage.tsx` → `hero-section.tsx`, `feature-grid.tsx` |
| Trip input form | `/` (below hero) | `trip-form.tsx` (destination, dates, 10 preference tags, 3-way pacing toggle) |
| AI itinerary generation | Form submit | `POST /api/itinerary/generate` → Gemini 2.5 Flash |
| Interactive Leaflet map | `/trip/:id` left panel | `leaflet-map.tsx` + `leaflet-routing-machine` |
| Day-by-day timeline | `/trip/:id` right panel | `trip-timeline-panel.tsx` (collapsible day headers with weather badges) |
| Per-activity cards | Inside timeline | `activity-card.tsx` (badges: time, category, cost, crowd, indoor/outdoor) |
| Swap outdoor → indoor backup | Card "Swap to Indoor" button | Zustand `swapToIndoorAlternate()` |
| Regenerate activity | Card "Regenerate" button | `POST /api/activity/regenerate` |
| Delete activity | Card "Delete" button (owner only) | Zustand `deleteActivity()` |
| Add AI-suggested activity | Timeline "Add activity" → sparkles | `POST /api/activity/generate-new` |
| Add custom place by name | Timeline "Add activity" → text input | `POST /api/activity/generate-custom` |
| Weather forecast badges | Timeline day headers | `use-weather.ts` → OpenWeatherMap 5-day forecast |
| Trip Simulator playback | Top toolbar play/pause/skip | `trip-simulator.tsx` (2.5s per stop) |
| PDF export | Top toolbar "Export PDF" | `generate-pdf.ts` (jsPDF + jspdf-autotable) |
| Calendar export | Top toolbar "Calendar" | `generate-ics.ts` (one VEVENT per activity) |
| Share URL | Top toolbar "Share" | `navigator.clipboard.writeText(location.href)` |
| Save trip to DB | Top toolbar "Save Trip" (logged-in) | `POST /api/trips` |
| Dashboard of saved trips | `/dashboard` (protected) | `DashboardPage.tsx` → `GET /api/trips` |
| Delete trip from dashboard | Hover card → trash icon | `DELETE /api/trips/:id` |
| Read-only shared trip view | `/trip/:id` for non-owners | `resolveOwnership` → server returns `{ trip, isOwner }` |
| Google sign-in | Nav bar "Sign In" | `GET /api/auth/google` → OAuth → `/auth/callback` |
| Sign out | Nav bar avatar → "Sign Out" | `POST /api/auth/logout` |
| Local trip persistence | Anonymous users | Zustand `persist` middleware → `localStorage["smart-travel-planner-store"]` |
| Explore placeholder | `/explore` | `ExplorePage.tsx` (coming-soon screen) |
| Mobile tabbed view | `/trip/:id` on small screens | shadcn Tabs (Map / Itinerary) |

---

## Tech Stack

### Frontend (`client/`)
| Package | Version | Purpose |
|---|---|---|
| `vite` | 6.0.7 | Dev server + production bundler |
| `react` | 19.2.0 | UI library |
| `react-dom` | 19.2.0 | DOM rendering |
| `typescript` | 5.7.2 | Type safety |
| `react-router-dom` | 7.1.1 | Client-side routing |
| `tailwindcss` | 4.0.0 | Utility-first CSS |
| `@tailwindcss/vite` | 4.0.0 | Vite integration for Tailwind v4 |
| `shadcn` | 4.0.2 | Component library (`base-nova` style) |
| `@base-ui/react` | 1.2.0 | Headless UI primitives (used by shadcn base-nova) |
| `class-variance-authority` | 0.7.1 | Component variant composition |
| `clsx` + `tailwind-merge` | — | Conditional className helpers |
| `lucide-react` | 0.577.0 | Icon set |
| `framer-motion` | 12.35.2 | Animations |
| `tw-animate-css` | 1.4.0 | Tailwind animation utilities |
| `zustand` | 5.0.11 | Global state (with `persist` middleware) |
| `axios` | 1.7.9 | HTTP client (`withCredentials: true` for session cookies) |
| `leaflet` | 1.9.4 | Map library |
| `react-leaflet` | 5.0.0 | React wrapper for Leaflet |
| `leaflet-routing-machine` | 3.2.12 | Real road routing between stops |
| `react-day-picker` | 9.14.0 | Date range picker |
| `date-fns` | 4.1.0 | Date utilities |
| `jspdf` + `jspdf-autotable` | 4.2.0 / 5.0.7 | Client-side PDF export |

### Backend (`server/`)
| Package | Version | Purpose |
|---|---|---|
| `express` | 4.21.2 | HTTP framework |
| `typescript` | 5.7.2 | Type safety |
| `tsx` | 4.19.2 | Dev server with hot reload |
| `cors` | 2.8.5 | CORS middleware |
| `cookie-parser` | 1.4.7 | Cookie parsing |
| `express-session` | 1.18.1 | Session management |
| `passport` | 0.7.0 | Authentication framework |
| `passport-google-oauth20` | 2.0.0 | Google OAuth 2.0 strategy |
| `@supabase/supabase-js` | 2.99.0 | Supabase Postgres client |
| `@google/generative-ai` | 0.24.1 | Google Gemini SDK |
| `dotenv` | 16.4.7 | `.env` loader |
| `connect-pg-simple` | 10.0.0 | (Optional) Postgres session store |
| `pg` | 8.13.1 | PostgreSQL driver |

### External Services
| Service | Role | Free tier |
|---|---|---|
| **Google Gemini 2.5 Flash** | Structured-JSON itinerary generation | ~1,500 req/day |
| **Supabase** | Postgres database (users + trips JSONB) | 500 MB, 2 projects |
| **Google OAuth 2.0** | Identity provider | Unlimited |
| **OpenWeatherMap** | 5-day weather forecast | 1,000 calls/day |
| **OpenStreetMap** | Map tiles | Free, no key |
| **Nominatim / Leaflet Routing** | Road routing | Free, no key |

---

## System Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                             USER'S BROWSER                                  │
│                                                                             │
│   ┌─────────────────── Vite React SPA (http://localhost:5173) ────────────┐ │
│   │                                                                       │ │
│   │   BrowserRouter                                                       │ │
│   │      │                                                                │ │
│   │      ├── /            → HomePage (hero + form)                        │ │
│   │      ├── /dashboard   → ProtectedRoute → DashboardPage                │ │
│   │      ├── /trip/:id    → TripPage → TripViewContent                    │ │
│   │      │                    ├── TripMapPanel → DynamicMap (React.lazy)  │ │
│   │      │                    └── TripTimelinePanel → ActivityCards       │ │
│   │      ├── /explore     → ExplorePage                                   │ │
│   │      └── /auth/callback → AuthCallbackPage                            │ │
│   │                                                                       │ │
│   │   AuthProvider (context)  ◄──────── GET /api/auth/me (on mount)       │ │
│   │      │                                                                │ │
│   │   Zustand store (trip-store.ts)                                       │ │
│   │      └── persist middleware ◄────► localStorage                       │ │
│   │                                                                       │ │
│   │   axios instance (lib/api.ts)                                         │ │
│   │      └── withCredentials: true                                        │ │
│   └───────────────────────────────┬───────────────────────────────────────┘ │
└───────────────────────────────────┼─────────────────────────────────────────┘
                                    │  HTTP + HttpOnly session cookie
                                    ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│              Express API (http://localhost:3001)                            │
│                                                                             │
│   app.use order:                                                            │
│      1. corsMiddleware         (origin: CLIENT_URL, credentials: true)      │
│      2. cookieParser                                                        │
│      3. express.json                                                        │
│      4. session                (name: stp.sid, HttpOnly, SameSite=Lax)      │
│      5. passport.initialize                                                 │
│      6. passport.session                                                    │
│                                                                             │
│   Routers:                                                                  │
│      /api/health        → { ok: true }                                      │
│      /api/auth/*        → auth.routes.ts → auth.controller.ts               │
│      /api/trips/*       → trips.routes.ts → trips.controller.ts             │
│      /api/*             → itinerary.routes.ts → itinerary.controller.ts    │
│                                                                             │
│   Services layer:                                                           │
│      services/supabase.service.ts   →  Supabase JS client                   │
│         ├── resolveUserIdByEmail(profile)                                   │
│         ├── findUserById(id)                                                │
│         ├── saveTripForUser(userId, itinerary)                              │
│         ├── getTripsForUser(userId)                                         │
│         ├── getTripById(tripId)                                             │
│         └── deleteTripForUser(tripId, userId)                               │
│                                                                             │
│      services/gemini.service.ts     →  GoogleGenerativeAI                   │
│         ├── callGemini(input)                                               │
│         ├── buildSystemPrompt(input, numDays)                               │
│         └── itinerarySchema (structured output)                             │
│                                                                             │
│      services/activity.service.ts   →  GoogleGenerativeAI                   │
│         ├── regenerateActivity(input)                                       │
│         ├── generateNewActivity(input)                                      │
│         └── generateCustomActivity(input)                                   │
└─────────────────────┬─────────────────────┬─────────────────────┬───────────┘
                      │                     │                     │
                      ▼                     ▼                     ▼
            ┌──────────────────┐  ┌──────────────────┐  ┌────────────────────┐
            │  Google OAuth    │  │ Google Gemini    │  │    Supabase        │
            │ accounts.google  │  │ 2.5 Flash API    │  │  Postgres + REST   │
            └──────────────────┘  └──────────────────┘  └────────────────────┘
```

### Key design decisions

- **HttpOnly session cookies** (not JWT in localStorage) — JavaScript cannot read them, so XSS cannot exfiltrate the session. The trade-off is stateful sessions, which require careful CORS configuration.
- **Email-based user resolution** — users are keyed by email, so the same user across devices always resolves to the same `users.id` row.
- **JSONB storage** — the full generated itinerary is stored as one Postgres JSONB column. This means the AI output shape can evolve without schema migrations.
- **Lazy-loaded Leaflet** — the 700 KB map bundle is code-split via `React.lazy` + `Suspense` so the landing page stays fast.
- **Split-screen on desktop, tabbed on mobile** — `/trip/:id` uses `md:grid-cols-2` for the map+timeline layout and falls back to shadcn `<Tabs>` below the `md` breakpoint.
- **Zustand `persist` middleware** — anonymous users still get full trip persistence via `localStorage["smart-travel-planner-store"]` without needing an account.
- **Structured JSON output from Gemini** — `responseMimeType: "application/json"` + `responseSchema` forces the model to return valid JSON matching the `Itinerary` shape every time.

---

## Database Schema

Two tables in Supabase Postgres. Apply this SQL in the Supabase SQL Editor before running the app:

```sql
-- ────────────────────────────────────────────────────────────────────────────
-- Users table
-- ────────────────────────────────────────────────────────────────────────────
-- OAuth profile cache, keyed by email. One row per unique email.
CREATE TABLE IF NOT EXISTS users (
  id          TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  name        TEXT,
  email       TEXT UNIQUE NOT NULL,
  image       TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ────────────────────────────────────────────────────────────────────────────
-- Trips table
-- ────────────────────────────────────────────────────────────────────────────
-- One row per saved itinerary. Full Itinerary object stored as JSONB for
-- schema flexibility as the AI output shape evolves.
CREATE TABLE IF NOT EXISTS trips (
  id                UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id           TEXT        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  destination       TEXT        NOT NULL,
  resolved_location TEXT        NOT NULL,
  start_date        DATE        NOT NULL,
  end_date          DATE        NOT NULL,
  pacing            TEXT        NOT NULL,
  itinerary         JSONB       NOT NULL,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_trips_user_id    ON trips(user_id);
CREATE INDEX IF NOT EXISTS idx_trips_created_at ON trips(created_at DESC);
```

### Column reference

**`users`**

| Column | Type | Notes |
|---|---|---|
| `id` | `TEXT PK` | Auto-generated UUID (as text) on insert. Referenced by `trips.user_id`. |
| `name` | `TEXT` | From Google profile `displayName`. Refreshed on every login. |
| `email` | `TEXT UNIQUE NOT NULL` | Primary lookup key. From Google profile `emails[0].value`. |
| `image` | `TEXT` | Avatar URL from Google profile `photos[0].value`. Refreshed on login. |
| `created_at` | `TIMESTAMPTZ` | Set once on first login. |

**`trips`**

| Column | Type | Notes |
|---|---|---|
| `id` | `UUID PK` | Auto-generated `gen_random_uuid()`. Used in `/trip/:id` URLs. |
| `user_id` | `TEXT FK` | References `users.id`. `ON DELETE CASCADE`. |
| `destination` | `TEXT` | Exactly what the user typed in the form (e.g., "India"). |
| `resolved_location` | `TEXT` | What Gemini actually planned for (e.g., "New Delhi"). Used as the display title. |
| `start_date` | `DATE` | ISO date `YYYY-MM-DD`. |
| `end_date` | `DATE` | ISO date `YYYY-MM-DD`. |
| `pacing` | `TEXT` | `"relaxed"` \| `"moderate"` \| `"packed"`. |
| `itinerary` | `JSONB` | Full `Itinerary` object (see TypeScript models below). |
| `created_at` | `TIMESTAMPTZ` | Set on insert. |
| `updated_at` | `TIMESTAMPTZ` | Currently not updated after insert (immutable trips). |

---

## Prerequisites

- **Node.js 18.18+** (20 LTS or newer recommended)
- **npm 9+**
- **Git**
- Service accounts (all free tier is sufficient):
  - [Google AI Studio](https://aistudio.google.com/app/apikey) — for `GEMINI_API_KEY`
  - [Supabase](https://app.supabase.com/) — Postgres database
  - [Google Cloud Console](https://console.cloud.google.com/apis/credentials) — OAuth 2.0 Client ID
  - [OpenWeatherMap](https://home.openweathermap.org/api_keys) — 5-day forecast API key (optional)

---

## Installation & Setup

### 1. Install dependencies

From the project root:

```bash
npm install                    # root scripts only
npm --prefix server install    # Express backend
npm --prefix client install    # Vite frontend
```

Or as a one-liner:

```bash
npm run install:all
```

### 2. Provision Supabase

1. Create a new project at [app.supabase.com](https://app.supabase.com).
2. Open **SQL Editor** in the left sidebar.
3. Paste the full schema SQL from [Database Schema](#database-schema) above and click **Run**.
4. Go to **Project Settings → API** and copy:
   - `Project URL` → will become `SUPABASE_URL` in your `.env`
   - `anon` `public` key → will become `SUPABASE_ANON_KEY`

### 3. Configure Google OAuth 2.0

1. Open [Google Cloud Console → APIs & Services → Credentials](https://console.cloud.google.com/apis/credentials).
2. Click **+ Create Credentials → OAuth client ID**.
3. Application type: **Web application**.
4. Under **Authorized redirect URIs**, click **+ Add URI** and paste:
   ```
   http://localhost:3001/api/auth/google/callback
   ```
5. Click **Create**. Copy the generated:
   - `Client ID` → `AUTH_GOOGLE_ID`
   - `Client secret` → `AUTH_GOOGLE_SECRET`

### 4. Get your Gemini API key

Visit [aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey), click **Create API Key**, and copy the value → `GEMINI_API_KEY`.

### 5. (Optional) Get an OpenWeatherMap key

Sign up at [openweathermap.org](https://home.openweathermap.org/users/sign_up), activate the free "Current Weather Data" plan, and copy the key → `VITE_OPENWEATHER_API_KEY`. If you skip this step, the weather badges are simply hidden.

### 6. Create your `.env` file

Copy the template:

```bash
cp .env.example .env
```

Then fill in every value (see full variable reference in the next section). Generate `AUTH_SECRET` with:

```bash
openssl rand -hex 32
```

The `.env` file is gitignored — it will never be committed.

---

## Environment Variables

All variables live in a single `.env` at the project root. The server reads them via `dotenv`, and Vite reads `VITE_*`-prefixed variables (configured in `client/vite.config.ts` via `envDir`).

| Variable | Scope | Required | Default | Purpose |
|---|---|---|---|---|
| `NODE_ENV` | server | — | `development` | `production` enables `secure: true` on the session cookie. |
| `PORT` | server | — | `3001` | API port. |
| `CLIENT_URL` | server | — | `http://localhost:5173` | Vite dev origin. Used as the CORS allowed origin and as the redirect target after OAuth. |
| `SERVER_URL` | server | — | `http://localhost:3001` | Where Express is reachable. Used to build the Google OAuth callback URL. |
| `AUTH_SECRET` | server | ✅ | — | 64-char hex string. Signs `express-session` cookies. |
| `AUTH_GOOGLE_ID` | server | ✅ | — | Google OAuth 2.0 client ID. |
| `AUTH_GOOGLE_SECRET` | server | ✅ | — | Google OAuth 2.0 client secret. |
| `GEMINI_API_KEY` | server | ✅ | — | Google AI Studio API key. |
| `SUPABASE_URL` | server | ✅ | — | Supabase project REST endpoint (e.g. `https://xxx.supabase.co`). |
| `SUPABASE_ANON_KEY` | server | ✅ | — | Supabase public anonymous key. |
| `DATABASE_URL` | server | — | `""` | Direct Postgres connection string for persistent sessions via `connect-pg-simple`. |
| `VITE_API_URL` | client | — | `http://localhost:3001` | Base URL for the axios instance in `lib/api.ts`. |
| `VITE_OPENWEATHER_API_KEY` | client | — | `""` | 5-day forecast key. Weather badges hide gracefully when missing. |

> **Security note**: Only variables prefixed with `VITE_` are exposed to the browser bundle. All other variables stay server-side and never leak to the client — verifiable by inspecting `client/dist/` after `npm run build:client`.

### Example `.env`

```env
NODE_ENV=development
PORT=3001
CLIENT_URL=http://localhost:5173
SERVER_URL=http://localhost:3001

AUTH_SECRET=b7f9c2e6a1d4f8e3c5b0a9d2f7e4c1b6a8d3f2e9c5b7a4d1f6e8c2b9a5d0f3e7

AUTH_GOOGLE_ID=461355538253-xxxxxxxxxxxxxxxx.apps.googleusercontent.com
AUTH_GOOGLE_SECRET=GOCSPX-xxxxxxxxxxxxxxxxxxxxx

GEMINI_API_KEY=AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX

SUPABASE_URL=https://yourproject.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.xxx...

VITE_API_URL=http://localhost:3001
VITE_OPENWEATHER_API_KEY=your_openweather_api_key
```

---

## Running the Application

Open **two terminals** in the project root:

```bash
# Terminal 1 — API server on http://localhost:3001
npm run dev:server
```

```bash
# Terminal 2 — Vite client on http://localhost:5173
npm run dev:client
```

Then open [http://localhost:5173](http://localhost:5173) in your browser.

### Quick sanity checks

```bash
# Server health
curl http://localhost:3001/api/health
# → {"ok":true,"env":"development"}

# Auth status (unauthenticated)
curl http://localhost:3001/api/auth/me
# → {"user":null}

# Google OAuth redirect
curl -I http://localhost:3001/api/auth/google
# → HTTP/1.1 302 Found
# → Location: https://accounts.google.com/o/oauth2/v2/auth?...
```

---

## Project Structure

```
SmartTravelPlanner-MERN/
│
├── package.json              ← root: dev:server, dev:client, install:all
├── .env.example              ← template (safe to commit)
├── .env                      ← real secrets (gitignored)
├── .gitignore
├── README.md                 ← this file
│
├── server/                   ← Express API — port 3001
│   ├── package.json
│   ├── tsconfig.json
│   └── src/
│       ├── index.ts                     ← bootstrap: CORS, session, passport, routes
│       ├── config.ts                    ← env validation (throws on missing required vars)
│       ├── passport.ts                  ← Google OAuth strategy + serialize/deserialize
│       │
│       ├── middleware/
│       │   ├── cors.ts                  ← cors({ origin: CLIENT_URL, credentials: true })
│       │   ├── auth.ts                  ← requireAuth → 401 if !req.user
│       │   └── error-handler.ts
│       │
│       ├── routes/
│       │   ├── auth.routes.ts           ← /api/auth/*
│       │   ├── trips.routes.ts          ← /api/trips (CRUD)
│       │   └── itinerary.routes.ts      ← /api/itinerary/*, /api/activity/*
│       │
│       ├── controllers/
│       │   ├── auth.controller.ts       ← getMe, logout
│       │   ├── trips.controller.ts      ← listTrips, createTrip, getTrip, deleteTrip
│       │   └── itinerary.controller.ts  ← generate + 3 activity handlers
│       │
│       ├── services/
│       │   ├── gemini.service.ts        ← callGemini() + system prompt + JSON schema
│       │   ├── activity.service.ts      ← regenerate/new/custom activity logic
│       │   └── supabase.service.ts      ← Supabase client + all DB query helpers
│       │
│       └── types/
│           ├── index.ts                 ← Itinerary, Activity, TripInput, SavedTrip
│           └── express.d.ts             ← req.user type augmentation
│
└── client/                   ← Vite React SPA — port 5173
    ├── package.json
    ├── tsconfig.json
    ├── vite.config.ts                   ← react + tailwindcss plugins + "@" alias
    ├── index.html                       ← loads Leaflet CSS + Geist fonts from CDN
    ├── components.json                  ← shadcn config (base-nova, rsc: false)
    │
    └── src/
        ├── main.tsx                     ← React DOM mount
        ├── App.tsx                      ← AuthProvider + BrowserRouter + Routes
        ├── globals.css                  ← Tailwind v4 + TerraElix theme (OKLCH)
        ├── vite-env.d.ts                ← ImportMeta types for VITE_* vars
        │
        ├── types/index.ts               ← shared types (mirror of server's)
        │
        ├── lib/
        │   ├── api.ts                   ← axios instance + all API call wrappers
        │   ├── utils.ts                 ← cn() helper
        │   ├── constants.ts             ← DAY_COLORS array
        │   ├── generate-pdf.ts          ← jsPDF export
        │   ├── generate-ics.ts          ← iCalendar export
        │   └── weather.ts               ← DayForecast type
        │
        ├── store/
        │   └── trip-store.ts            ← Zustand + persist middleware
        │
        ├── hooks/
        │   └── use-weather.ts           ← OpenWeatherMap 5-day forecast
        │
        ├── context/
        │   └── auth-context.tsx         ← AuthProvider + useAuth()
        │
        ├── pages/
        │   ├── HomePage.tsx             ← landing + trip form
        │   ├── DashboardPage.tsx        ← useEffect fetch → DashboardContent
        │   ├── ExplorePage.tsx          ← placeholder
        │   ├── TripPage.tsx             ← useParams + fetch → TripViewContent
        │   └── AuthCallbackPage.tsx     ← post-OAuth refresh + navigate
        │
        └── components/
            ├── ui/                      ← shadcn primitives (13 files)
            │   ├── badge, button, calendar, card, input, label
            │   ├── popover, select, sheet, skeleton
            │   └── tabs, toggle, toggle-group
            ├── landing/
            │   ├── hero-section.tsx     ← headline + CTA
            │   └── feature-grid.tsx     ← 4 feature cards
            ├── layout/
            │   ├── nav-bar.tsx          ← logo + nav + auth popover
            │   └── footer.tsx
            ├── trip-form.tsx             ← destination / dates / preferences / pacing
            ├── date-range-picker.tsx    ← popover-wrapped day picker
            ├── dynamic-map.tsx           ← React.lazy wrapper for leaflet-map
            ├── leaflet-map.tsx           ← Leaflet + routing machine + custom icons
            ├── trip-map-panel.tsx        ← passes props to DynamicMap
            ├── trip-timeline-panel.tsx   ← day-by-day with weather badges
            ├── trip-simulator.tsx        ← play/pause/skip playback
            ├── trip-view-content.tsx     ← orchestrator for /trip/:id
            ├── activity-card.tsx         ← time + badges + swap/regen/delete
            ├── add-activity-button.tsx   ← AI suggest + custom place input
            └── dashboard-content.tsx     ← card grid + delete
```

---

## REST API Reference

All endpoints are rooted at `http://localhost:3001` in development. Protected endpoints require the `stp.sid` HttpOnly session cookie set by the Google OAuth callback — in practice the browser must be signed in, and axios must use `withCredentials: true`.

### `GET /api/health`

Health check. Always returns 200.

**Response 200**
```json
{ "ok": true, "env": "development" }
```

---

### Auth endpoints

#### `GET /api/auth/google`

Initiate Google OAuth 2.0 flow. The browser is redirected to Google's consent screen with scopes `profile` and `email`.

**Response 302**
```
Location: https://accounts.google.com/o/oauth2/v2/auth?response_type=code&client_id=...&redirect_uri=http%3A%2F%2Flocalhost%3A3001%2Fapi%2Fauth%2Fgoogle%2Fcallback&scope=profile%20email
```

#### `GET /api/auth/google/callback`

Google's OAuth callback endpoint. Passport verifies the authorization code, calls `resolveUserIdByEmail()` to upsert the user in Supabase, stores `user.id` in the session, sets an HttpOnly cookie, and redirects to the client.

**Response 302** (success)
```
Set-Cookie: stp.sid=s%3A...; Path=/; HttpOnly; SameSite=Lax
Location: http://localhost:5173/auth/callback
```

**Response 302** (failure)
```
Location: http://localhost:5173/?auth=failed
```

#### `GET /api/auth/me`

Return the currently authenticated user, or `null` if not signed in. Safe to call from any context — never returns 401.

**Response 200** (authenticated)
```json
{
  "user": {
    "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "email": "traveler@example.com",
    "name": "Alex Traveler",
    "image": "https://lh3.googleusercontent.com/a/ACg8oc..."
  }
}
```

**Response 200** (unauthenticated)
```json
{ "user": null }
```

#### `POST /api/auth/logout`

Destroy the session and clear the cookie. **Auth required.**

**Response 200**
```json
{ "success": true }
```

**Response 401** (not logged in)
```json
{ "error": "Unauthorized" }
```

---

### Itinerary endpoints

#### `POST /api/itinerary/generate`

Generate a full multi-day itinerary via Gemini 2.5 Flash. Not protected — anonymous users can generate trips.

**Request body** (`TripInput`)
```json
{
  "destination": "Paris",
  "startDate": "2026-05-01",
  "endDate": "2026-05-03",
  "preferences": ["Museums", "Food & Dining"],
  "pacing": "moderate"
}
```

**Validation rules enforced server-side:**
- Trip must be 1–14 days long
- `pacing` must be one of `"relaxed"` \| `"moderate"` \| `"packed"`
- Country destinations with ≤2 days are auto-focused to the capital city
- Each day gets 1–2 / 3–4 / 5–7 activities respectively

**Response 200** (`{ success: true, itinerary: Itinerary }`)
```json
{
  "success": true,
  "itinerary": {
    "destination": "Paris",
    "resolvedLocation": "Paris",
    "startDate": "2026-05-01",
    "endDate": "2026-05-03",
    "pacing": "moderate",
    "estimatedTotalBudget": "$250 - $400",
    "days": [
      {
        "dayNumber": 1,
        "date": "2026-05-01",
        "title": "Historic Heart of Paris",
        "estimatedDayBudget": "$80 - $130",
        "activities": [
          {
            "name": "Louvre Museum",
            "description": "World's largest art museum, home to the Mona Lisa and Venus de Milo.",
            "time": "09:00 AM - 12:00 PM",
            "category": "museum",
            "isOutdoor": false,
            "latitude": 48.8611,
            "longitude": 2.3359,
            "costEstimate": "$$",
            "travelTimeToNext": "10 min walk",
            "whyThisPlace": "The signature experience of Paris—35,000 works including the Mona Lisa under a glass pyramid designed by I. M. Pei.",
            "crowdPrediction": "High",
            "nearbyRestaurants": [
              {
                "name": "Café Marly",
                "cuisine": "French",
                "costEstimate": "$$",
                "latitude": 48.8614,
                "longitude": 2.3358
              }
            ],
            "backupIndoorActivity": null
          }
        ]
      }
    ]
  }
}
```

**Response 400** (validation error)
```json
{ "success": false, "error": "End date must be on or after the start date." }
```

**Response 429** (Gemini rate limit)
```json
{ "success": false, "error": "API rate limit reached. Please wait a moment and try again." }
```

**Response 502** (unexpected Gemini output)
```json
{ "success": false, "error": "The AI returned an unexpected response format. Please try again." }
```

#### `POST /api/activity/regenerate`

Replace a single activity with an AI-generated alternative in the same city/time slot. Temperature is set to 0.9 for higher variability.

**Request body**
```json
{
  "currentActivity": {
    "name": "Louvre Museum",
    "time": "09:00 AM - 12:00 PM",
    "category": "museum",
    "travelTimeToNext": "10 min walk"
  },
  "location": "Paris",
  "date": "2026-05-01"
}
```

**Response 200**
```json
{
  "success": true,
  "activity": {
    "name": "Musée d'Orsay",
    "description": "Premier Impressionist collection housed in a former Beaux-Arts railway station.",
    "time": "09:00 AM - 12:00 PM",
    "category": "museum",
    "isOutdoor": false,
    "latitude": 48.8600,
    "longitude": 2.3266,
    "costEstimate": "$$",
    "travelTimeToNext": "10 min walk",
    "whyThisPlace": "Van Gogh, Monet, Degas, and Renoir masterpieces in an architecturally stunning converted train station.",
    "crowdPrediction": "High",
    "nearbyRestaurants": [],
    "backupIndoorActivity": null
  }
}
```

#### `POST /api/activity/generate-new`

Generate a brand-new AI-suggested activity for a time slot, avoiding names in `existingActivityNames`.

**Request body**
```json
{
  "existingActivityNames": ["Louvre Museum", "Eiffel Tower"],
  "location": "Paris",
  "date": "2026-05-01",
  "timeSlot": "3:00 PM - 5:00 PM"
}
```

**Response 200**

Same shape as `/api/activity/regenerate`.

#### `POST /api/activity/generate-custom`

Generate activity details for a **specific place the user named**. Temperature 0.3 for deterministic coordinate lookup.

**Request body**
```json
{
  "placeName": "Sainte-Chapelle",
  "location": "Paris",
  "date": "2026-05-01",
  "timeSlot": "2:00 PM - 4:00 PM"
}
```

**Response 200**

Same shape as `/api/activity/regenerate`.

---

### Trip endpoints

#### `GET /api/trips`

List all saved trips for the authenticated user, ordered by `created_at DESC`. **Auth required.**

**Response 200** (`SavedTrip[]`)
```json
[
  {
    "id": "5f8a9b2c-1d3e-4f5a-8b7c-6d9e0f1a2b3c",
    "user_id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "destination": "Paris",
    "resolved_location": "Paris",
    "start_date": "2026-05-01",
    "end_date": "2026-05-03",
    "pacing": "moderate",
    "itinerary": { "...full Itinerary object..." },
    "created_at": "2026-04-15T12:34:56.789Z",
    "updated_at": "2026-04-15T12:34:56.789Z"
  }
]
```

#### `POST /api/trips`

Persist a new trip for the authenticated user. **Auth required.**

**Request body**
```json
{ "itinerary": { "...full Itinerary object from /api/itinerary/generate..." } }
```

**Response 200**
```json
{ "tripId": "5f8a9b2c-1d3e-4f5a-8b7c-6d9e0f1a2b3c" }
```

**Response 400** (invalid payload)
```json
{ "error": "Invalid itinerary payload." }
```

#### `GET /api/trips/:id`

Retrieve a single trip by ID. **Public** — any user (including unauthenticated) can view a trip URL. The response includes an `isOwner` boolean so the client knows whether to render edit controls or a read-only view.

**Response 200**
```json
{
  "trip": {
    "id": "5f8a9b2c-1d3e-4f5a-8b7c-6d9e0f1a2b3c",
    "user_id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "destination": "Paris",
    "resolved_location": "Paris",
    "start_date": "2026-05-01",
    "end_date": "2026-05-03",
    "pacing": "moderate",
    "itinerary": { "..." },
    "created_at": "2026-04-15T12:34:56.789Z",
    "updated_at": "2026-04-15T12:34:56.789Z"
  },
  "isOwner": true
}
```

**Response 404**
```json
{ "error": "Trip not found." }
```

#### `DELETE /api/trips/:id`

Delete a trip. Only the owner can delete — the SQL filter `WHERE id = :id AND user_id = :userId` silently no-ops for non-owners. **Auth required.**

**Response 200**
```json
{ "success": true }
```

---

## TypeScript Data Models

All shared types live in [`server/src/types/index.ts`](./server/src/types/index.ts) and are mirrored in [`client/src/types/index.ts`](./client/src/types/index.ts). The two files are identical — keep them in sync when modifying.

```ts
// ─── User input ──────────────────────────────────────────────────────────────

export type Pacing = "relaxed" | "moderate" | "packed";

export interface TripInput {
  destination: string;          // Free-text destination (city or country)
  startDate: string;            // ISO date YYYY-MM-DD
  endDate: string;              // ISO date YYYY-MM-DD
  preferences: string[];        // User-selected tags, e.g. ["Museums", "Food"]
  pacing: Pacing;
}

// ─── Activity ────────────────────────────────────────────────────────────────

export type CostEstimate = "$" | "$$" | "$$$";
export type CrowdLevel = "Low" | "Medium" | "High";

export interface NearbyRestaurant {
  name: string;                 // Real venue name
  cuisine: string;              // e.g. "Italian", "Japanese"
  costEstimate: CostEstimate;
  latitude: number;             // Real GPS coordinate (≥3 decimals)
  longitude: number;
}

export interface Activity {
  name: string;                 // Real place name
  description: string;          // 1–2 sentences
  time: string;                 // e.g. "09:00 AM - 11:00 AM"
  category: string;             // museum | restaurant | park | landmark | market |
                                // nightlife | adventure | shopping | cultural | nature
  isOutdoor: boolean;
  latitude: number;             // Real GPS coordinate (≥3 decimals)
  longitude: number;
  costEstimate: CostEstimate;
  travelTimeToNext: string | null;   // e.g. "15 min walk", null for last of day
  backupIndoorActivity: Activity | null;  // Required when isOutdoor=true
  whyThisPlace?: string;        // 1–2 sentence compelling reason
  crowdPrediction?: CrowdLevel;
  nearbyRestaurants?: NearbyRestaurant[];  // 0–2 nearby food spots
}

// ─── Day + Itinerary ─────────────────────────────────────────────────────────

export interface DayPlan {
  dayNumber: number;            // 1-indexed
  date: string;                 // ISO date YYYY-MM-DD
  title: string;                // e.g. "Historic Quarter & River Walk"
  activities: Activity[];       // 1–7 activities depending on pacing
  estimatedDayBudget?: string;  // e.g. "$45 - $80"
}

export interface Itinerary {
  destination: string;          // Original user input
  resolvedLocation: string;     // What Gemini actually planned for
  startDate: string;
  endDate: string;
  pacing: Pacing;
  days: DayPlan[];
  estimatedTotalBudget?: string; // e.g. "$250 - $400"
}

// ─── Database row ────────────────────────────────────────────────────────────

export interface SavedTrip {
  id: string;                   // UUID
  user_id: string;              // References users.id
  destination: string;
  resolved_location: string;
  start_date: string;
  end_date: string;
  pacing: string;
  itinerary: Itinerary;         // JSONB column
  created_at: string;           // ISO timestamp
  updated_at: string;
}

// ─── Response envelopes ──────────────────────────────────────────────────────

export type GenerateItineraryResponse =
  | { success: true; itinerary: Itinerary }
  | { success: false; error: string };
```

---

## Authentication Flow

```
┌─────────┐              ┌─────────┐              ┌────────┐             ┌──────────┐
│ Browser │              │ Express │              │ Google │             │ Supabase │
└────┬────┘              └────┬────┘              └───┬────┘             └─────┬────┘
     │                        │                       │                        │
     │ 1. Click "Sign In"     │                       │                        │
     │───── location.href ───►│                       │                        │
     │    /api/auth/google    │                       │                        │
     │                        │                       │                        │
     │                        │ 2. passport.authenticate redirects to Google   │
     │◄──── 302 redirect ─────│                       │                        │
     │                        │                       │                        │
     │ 3. Google consent screen                       │                        │
     │───────────────────────────────────────────────►│                        │
     │                        │                       │                        │
     │ 4. User approves       │                       │                        │
     │◄───── 302 with code + state ───────────────────│                        │
     │                        │                       │                        │
     │ 5. GET /api/auth/google/callback?code=...&state=...                     │
     │───────────────────────►│                       │                        │
     │                        │                       │                        │
     │                        │ 6. Exchange code for tokens                    │
     │                        │──────────────────────►│                        │
     │                        │◄── profile + access_token                      │
     │                        │                       │                        │
     │                        │ 7. resolveUserIdByEmail(profile)                │
     │                        │─────────────────────────────────────────────► │
     │                        │◄── { id } (upserted) ─────────────────────────│
     │                        │                       │                        │
     │                        │ 8. passport.serializeUser → session            │
     │                        │    (stores user.id in express-session)         │
     │                        │                                                │
     │◄── 302 + Set-Cookie: stp.sid=... ──────────────│                        │
     │    Location: /auth/callback                    │                        │
     │                        │                       │                        │
     │ 9. React /auth/callback page mounts            │                        │
     │ 10. fetch('/api/auth/me', { credentials: 'include' })                   │
     │───────────────────────►│                       │                        │
     │                        │                       │                        │
     │                        │ 11. passport.deserializeUser from session.user │
     │                        │─────────────────────────────────────────────► │
     │                        │◄── users row ─────────────────────────────────│
     │                        │                       │                        │
     │◄── { user: {...} } ────│                       │                        │
     │                        │                       │                        │
     │ 12. AuthContext stores user, navigate('/dashboard')                     │
```

**Why HttpOnly cookies (not JWT in localStorage)?** `HttpOnly` cookies are invisible to JavaScript — even an XSS vulnerability cannot read them. JWT in `localStorage` is a common mistake that makes your auth tokens stealable via any `<script>` injection. The trade-off is that cookies are stateful and require `credentials: true` on both the CORS middleware and axios.

**Session lifetime:** 30 days (`maxAge: 30 * 24 * 60 * 60 * 1000` in `server/src/index.ts`).

**Cookie attributes:**
- `name`: `stp.sid`
- `httpOnly`: `true`
- `sameSite`: `"lax"`
- `secure`: `false` in dev, `true` when `NODE_ENV=production`
- `maxAge`: 30 days

---

## Itinerary Generation Pipeline

```
 1. User fills <TripForm />
      destination, startDate, endDate, preferences[], pacing
         │
         ▼
 2. trip-form.tsx → handleSubmit()
         │
         ▼
 3. api.post('/api/itinerary/generate', input)    ← client/src/lib/api.ts
         │  Content-Type: application/json
         │  withCredentials: true
         ▼
 4. itinerary.controller.ts → generateItineraryHandler
      ├── Validate required fields (400 if missing)
      └── await callGemini(input)
             │
             ▼
 5. gemini.service.ts → callGemini()
      ├── Compute numDays (throw if <1 or >14)
      ├── buildSystemPrompt(input, numDays)    ← the 130-line instruction set
      │     - Destination rules (country → capital if ≤2 days)
      │     - Pacing rules (1–2 / 3–4 / 5–7 activities per day)
      │     - Preference prioritization
      │     - Geographic clustering + dining placement
      │     - Real GPS coordinates (≥3 decimals, no water bodies)
      │     - Cost estimate definitions
      │     - "Why this place" requirement
      │     - Crowd prediction heuristics
      │     - Nearby restaurants (1–2 real venues)
      │     - Budget estimation formula
      │     - Backup indoor activity for all outdoor stops
      │     - Critical: only REAL places (no hallucinations)
      │
      ├── Configure Gemini model:
      │     model: "gemini-2.5-flash"
      │     systemInstruction: buildSystemPrompt(...)
      │     generationConfig:
      │       responseMimeType: "application/json"
      │       responseSchema: itinerarySchema   ← forces structured output
      │       temperature: 0.7
      │
      └── await model.generateContent(prompt)
             │
             ▼
 6. Gemini 2.5 Flash returns JSON matching the schema
         │
         ▼
 7. JSON.parse → back to itinerary.controller.ts
      ├── validateItinerary(data) — structural sanity check
      ├── Normalize missing optional fields:
      │     - estimatedDayBudget ?? ""
      │     - travelTimeToNext ?? null
      │     - whyThisPlace ?? ""
      │     - crowdPrediction ?? "Medium"
      │     - nearbyRestaurants ?? []
      │     - Flatten backupIndoorActivity (travelTimeToNext=null, backup=null)
      └── res.json({ success: true, itinerary: data })
         │
         ▼
 8. Back in trip-form.tsx:
      ├── useTripStore.setItinerary(result.itinerary)
      │        ↓ Zustand persist middleware writes to localStorage
      │
      ├── if (user logged in):
      │     └── saveResult = await api.post('/api/trips', { itinerary })
      │         └── navigate(`/trip/${saveResult.tripId}`)
      │
      └── else:
            ├── localTripId = crypto.randomUUID()
            ├── useTripStore.setState({ localTripId })
            └── navigate(`/trip/${localId}`)
         │
         ▼
 9. TripPage → useParams() → fetchTripById(id)
      │
      ├── If response OK: setSavedTrip(trip), setIsOwner(isOwner)
      └── If 404: use Zustand store if localTripId === tripId
         │
         ▼
10. <TripViewContent />
      ├── <TripMapPanel />
      │     └── <DynamicMap />  (React.lazy wrapper)
      │           └── <LeafletMap />  (loaded on demand)
      │                 ├── MapContainer (OpenStreetMap tiles)
      │                 ├── Markers color-coded by day, numbered
      │                 ├── Leaflet Routing Machine draws real road routes
      │                 └── FitBoundsToDay auto-zooms on active day
      │
      └── <TripTimelinePanel />
            ├── useWeather(lat, lng) → OpenWeatherMap 5-day forecast
            ├── Collapsible day headers with weather badges
            └── <ActivityCard /> per activity
                  ├── "Swap to Indoor" (when rain + backup exists)
                  │     → swapToIndoorAlternate(dayIdx, actIdx)
                  ├── "Regenerate Activity"
                  │     → api.post('/api/activity/regenerate', ...)
                  │     → replaceActivity(dayIdx, actIdx, newActivity)
                  └── "Delete" (min 1 activity per day enforced)
                        → deleteActivity(dayIdx, actIdx)
```

### Gemini model configuration per endpoint

| Endpoint | Temperature | Rationale |
|---|---|---|
| `/api/itinerary/generate` | `0.7` | Balanced creativity for full itinerary |
| `/api/activity/regenerate` | `0.9` | High variability — user wants something different |
| `/api/activity/generate-new` | `0.9` | High variability for "surprise me" suggestions |
| `/api/activity/generate-custom` | `0.3` | Deterministic — user named a specific place, we want accurate lookup |

---

## State Management

Global client state lives in a single Zustand store at `client/src/store/trip-store.ts`. It uses the `persist` middleware to mirror state to `localStorage` under the key `smart-travel-planner-store`.

### State shape

```ts
interface TripStore {
  // State
  tripInput: TripInput | null;       // Last form submission
  itinerary: Itinerary | null;       // Current itinerary being viewed/edited
  isLoading: boolean;                // Generation in progress
  error: string | null;              // Last error message
  activeDayIndex: number;            // Which day the map is focused on
  localTripId: string | null;        // UUID for anonymous (unsaved) trips

  // Actions
  setTripInput: (input: TripInput) => void;
  setItinerary: (itinerary: Itinerary) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setActiveDayIndex: (index: number) => void;
  swapToIndoorAlternate: (dayIndex: number, activityIndex: number) => void;
  replaceActivity: (dayIndex: number, activityIndex: number, newActivity: Activity) => void;
  deleteActivity: (dayIndex: number, activityIndex: number) => void;
  addActivity: (dayIndex: number, newActivity: Activity) => void;
  reset: () => void;
}
```

### Persistence

Only a subset of state is persisted to `localStorage` via `partialize`:

```ts
partialize: (state) => ({
  tripInput:      state.tripInput,
  itinerary:      state.itinerary,
  activeDayIndex: state.activeDayIndex,
  localTripId:    state.localTripId,
})
```

Fields like `isLoading` and `error` are intentionally excluded — they should always start fresh.

### Action invariants

- **`swapToIndoorAlternate`** — swaps the activity with its `backupIndoorActivity`. The previous outdoor activity becomes the new backup, so swapping back is possible. No-op if no backup exists.
- **`deleteActivity`** — refuses to delete the last activity in a day (minimum 1 activity enforced). Also clears `travelTimeToNext` on the new last activity.
- **`addActivity`** — appends to the day. The previously-last activity gets a default `travelTimeToNext` ("~15 min") if it was `null`.
- **`reset`** — resets to `initialState`. Used by the "New Trip" button to clear the store before navigating home.

---

## Client Routing

All routes are declared in `client/src/App.tsx`:

| Path | Component | Protection | Purpose |
|---|---|---|---|
| `/` | `HomePage` | Public | Landing page with hero, feature grid, and trip form |
| `/dashboard` | `DashboardPage` | `ProtectedRoute` → redirects to `/` if unauthenticated | Grid of saved trips with delete |
| `/explore` | `ExplorePage` | Public | Coming-soon placeholder |
| `/trip/:id` | `TripPage` | Public | Trip detail. Works for both DB trips and local trips. Read-only for non-owners. |
| `/auth/callback` | `AuthCallbackPage` | Public | Post-OAuth landing — refreshes auth context and redirects to `/dashboard` |
| `*` | `<Navigate to="/" replace />` | — | 404 fallback |

### `ProtectedRoute` behavior

```tsx
function ProtectedRoute({ children }) {
  const { status } = useAuth();
  if (status === "loading") return <Spinner />;
  if (status === "unauthenticated") return <Navigate to="/" replace />;
  return <>{children}</>;
}
```

The `"loading"` branch is important — on first mount, `AuthContext` is fetching `/api/auth/me` and the status is `"loading"`, not `"unauthenticated"`. Without this branch, an authenticated user reloading `/dashboard` would be briefly redirected to `/` before the auth check completes.

---

## Available Scripts

Run from the project root:

| Script | What it does |
|---|---|
| `npm run dev:server` | Starts Express on `:3001` with `tsx watch` (hot reload) |
| `npm run dev:client` | Starts Vite on `:5173` |
| `npm run build:server` | TypeScript compile server to `server/dist/` |
| `npm run build:client` | Type-check + Vite production build to `client/dist/` |
| `npm run install:all` | Install root + server + client in one command |

Per-workspace scripts (run from inside `server/` or `client/`):

```bash
# server/
npm run dev         # tsx watch src/index.ts
npm run build       # tsc
npm run start       # node dist/index.js
npm run typecheck   # tsc --noEmit

# client/
npm run dev         # vite
npm run build       # tsc --noEmit && vite build
npm run preview     # preview the production build on :4173
npm run typecheck   # tsc --noEmit
```

---

## Build & Production

### Server build

```bash
npm run build:server
```

Emits `server/dist/`. Run the compiled code with:

```bash
cd server && npm start
```

The server listens on `PORT` (default `3001`). In production, set `NODE_ENV=production` so the session cookie is marked `Secure`.

### Client build

```bash
npm run build:client
```

Emits `client/dist/` (static assets). The build includes:

- **Type check** (`tsc --noEmit`) — fails on any TS error
- **Vite production bundle** — minified, tree-shaken, code-split
- **Leaflet code split** — the ~700 KB map chunk is lazy-loaded via `React.lazy` so the landing page ships under 400 KB gzipped

Output size (reference):

```
dist/index.html                              1.03 kB │ gzip:   0.51 kB
dist/assets/leaflet-map-*.css               24.19 kB │ gzip:  10.29 kB
dist/assets/index-*.css                     73.93 kB │ gzip:  12.57 kB
dist/assets/purify.es-*.js                  22.90 kB │ gzip:   8.80 kB
dist/assets/index.es-*.js                  159.60 kB │ gzip:  53.36 kB
dist/assets/html2canvas.esm-*.js           202.38 kB │ gzip:  47.71 kB
dist/assets/leaflet-map-*.js               708.85 kB │ gzip: 114.56 kB
dist/assets/index-*.js                   1,220.93 kB │ gzip: 385.72 kB
```

Preview the production build locally:

```bash
npm --prefix client run preview
```

### Production deployment notes

- **Two separate deployments** are recommended: the Vite `client/dist/` goes on any static host (Vercel, Netlify, Cloudflare Pages), and the Express server goes on a Node host (Render, Railway, Fly.io).
- **Update the redirect URI** in Google Cloud Console to your production callback: `https://api.yourdomain.com/api/auth/google/callback`.
- **Update `CLIENT_URL` and `SERVER_URL`** env vars to your real domains.
- **Set `NODE_ENV=production`** so the session cookie is marked `Secure` (only sent over HTTPS).
- **For session persistence across restarts**, set `DATABASE_URL` to your Postgres connection string and wire up `connect-pg-simple` in `server/src/index.ts`. In local dev, in-memory sessions are fine.
- **Serve the client over HTTPS** — required for `Secure` cookies to work across the frontend and backend origins.

---

Built on the MERN-ish stack. Happy travels. 🌍
