import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { config } from "./config.js";
import { resolveUserIdByEmail, findUserById } from "./services/supabase.service.js";

passport.use(
  new GoogleStrategy(
    {
      clientID: config.googleClientId,
      clientSecret: config.googleClientSecret,
      callbackURL: `${config.serverUrl}/api/auth/google/callback`,
    },
    async (_accessToken, _refreshToken, profile, done) => {
      try {
        const email = profile.emails?.[0]?.value;
        if (!email) {
          return done(new Error("Google account has no email"));
        }

        const userId = await resolveUserIdByEmail({
          email,
          name: profile.displayName ?? null,
          image: profile.photos?.[0]?.value ?? null,
        });

        if (!userId) {
          return done(new Error("Failed to resolve user in database"));
        }

        done(null, {
          id: userId,
          email,
          name: profile.displayName ?? null,
          image: profile.photos?.[0]?.value ?? null,
        });
      } catch (err) {
        done(err as Error);
      }
    }
  )
);

passport.serializeUser((user, done) => {
  done(null, (user as Express.User).id);
});

passport.deserializeUser(async (id: string, done) => {
  try {
    const user = await findUserById(id);
    if (!user) return done(null, false);
    done(null, user);
  } catch (err) {
    done(err as Error);
  }
});

export { passport };
