import { config as loadDotenv } from "dotenv";
import { fileURLToPath } from "url";
import { dirname, resolve } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
loadDotenv({ path: resolve(__dirname, "../../.env") });

function required(name: string, value: string | undefined): string {
  if (!value || value.trim() === "") {
    throw new Error(`Missing required env var: ${name}`);
  }
  return value;
}

function optional(value: string | undefined, fallback: string): string {
  return value && value.trim() !== "" ? value : fallback;
}

export const config = {
  port: Number(optional(process.env.PORT, "3001")),
  clientUrl: optional(process.env.CLIENT_URL, "http://localhost:5173"),
  serverUrl: optional(process.env.SERVER_URL, "http://localhost:3001"),
  nodeEnv: optional(process.env.NODE_ENV, "development"),

  authSecret: required("AUTH_SECRET", process.env.AUTH_SECRET),
  googleClientId: required("AUTH_GOOGLE_ID", process.env.AUTH_GOOGLE_ID),
  googleClientSecret: required("AUTH_GOOGLE_SECRET", process.env.AUTH_GOOGLE_SECRET),

  geminiApiKey: required("GEMINI_API_KEY", process.env.GEMINI_API_KEY),

  supabaseUrl: required("SUPABASE_URL", process.env.SUPABASE_URL),
  supabaseAnonKey: required("SUPABASE_ANON_KEY", process.env.SUPABASE_ANON_KEY),

  databaseUrl: process.env.DATABASE_URL ?? "",
};

export const isProduction = config.nodeEnv === "production";
