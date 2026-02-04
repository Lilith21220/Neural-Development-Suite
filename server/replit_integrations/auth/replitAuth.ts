import * as client from "openid-client";
import { Strategy, type VerifyFunction } from "openid-client/passport";

import passport from "passport";
import session from "express-session";
import type { Express, RequestHandler } from "express";
import memoize from "memoizee";
import connectPg from "connect-pg-simple";
import { authStorage } from "./storage";

/* -------------------------------------------------------------------------- */
/*                               OIDC CONFIG                                   */
/* -------------------------------------------------------------------------- */

const getOidcConfig = memoize(
  async () => {
    return await client.discovery(
      new URL(process.env.ISSUER_URL ?? "https://replit.com/oidc"),
      process.env.REPL_ID!
    );
  },
  { maxAge: 3600 * 1000 }
);

/* -------------------------------------------------------------------------- */
/*                               SESSION SETUP                                 */
/* -------------------------------------------------------------------------- */

export function getSession() {
  const sessionTtl = 7 * 24 * 60 * 60 * 1000; // 1 week

  const pgStore = connectPg(session);
  const sessionStore = new pgStore({
    conString: process.env.DATABASE_URL,
    createTableIfMissing: false,
    ttl: sessionTtl,
    tableName: "sessions",
  });

  return session({
    secret: process.env.SESSION_SECRET!,
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: true,
      maxAge: sessionTtl,
    },
  });
}

/* -------------------------------------------------------------------------- */
/*                            SESSION USER UPDATE                              */
/* -------------------------------------------------------------------------- */

function updateUserSession(
  user: any,
  tokens: client.TokenEndpointResponse & client.TokenEndpointResponseHelpers
) {
  const claims = typeof tokens.claims === "function" ? tokens.claims() : {};

  user.claims = claims;
  user.access_token = tokens.access_token;
  user.refresh_token = tokens.refresh_token;
  user.expires_at = claims?.exp;
}

/* -------------------------------------------------------------------------- */
/*                             USER UPSERT (DB)                                */
/* -------------------------------------------------------------------------- */

async function upsertUser(userData: {
  id?: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  profileImageUrl?: string;
}) {
  // authStorage.upsertUser ОБЯЗАН возвращать пользователя
  return await authStorage.upsertUser({
    id: userData.id,
    email: userData.email,
    firstName: userData.firstName,
    lastName: userData.lastName,
    profileImageUrl: userData.profileImageUrl,
  });
}

/* -------------------------------------------------------------------------- */
/*                                 AUTH SETUP                                  */
/* -------------------------------------------------------------------------- */

export async function setupAuth(app: Express) {
  app.set("trust proxy", 1);
  app.use(getSession());
  app.use(passport.initialize());
  app.use(passport.session());

  const config = await getOidcConfig();

  /* ------------------------------ VERIFY LOGIC ----------------------------- */

  const verify: VerifyFunction = async (
    tokens: client.TokenEndpointResponse & client.TokenEndpointResponseHelpers,
    verified: passport.AuthenticateCallback
  ) => {
    try {
      const claims =
        typeof tokens.claims === "function"
          ? tokens.claims()
          : (tokens as any).id_token_payload || {};

      const userData = {
        id: claims.sub ?? undefined,
        email: claims.email ?? claims.preferred_username ?? undefined,
        firstName: claims.given_name ?? undefined,
        lastName: claims.family_name ?? undefined,
        profileImageUrl: claims.picture ?? undefined,
      };

      const savedUser = await upsertUser(userData);

      const sessionUser = {
        id: savedUser?.id ?? userData.id,
        email: savedUser?.email ?? userData.email,
        firstName: savedUser?.firstName ?? userData.firstName,
      };

      updateUserSession(sessionUser, tokens);

      verified(null, sessionUser);
    } catch (err) {
      console.error("Error in OIDC verify:", err);
      verified(err as Error);
    }
  };

  /* -------------------------- STRATEGY MANAGEMENT -------------------------- */

  const registeredStrategies = new Set<string>();

  const ensureStrategy = (domain: string) => {
    const strategyName = `replitauth:${domain}`;

    if (!registeredStrategies.has(strategyName)) {
      const strategy = new Strategy(
        {
          name: strategyName,
          config,
          scope: "openid email profile offline_access",
          callbackURL: `https://${domain}/api/callback`,
        },
        verify
      );

      passport.use(strategy);
      registeredStrategies.add(strategyName);
    }
  };

  /* --------------------------- PASSPORT SESSION ---------------------------- */

  passport.serializeUser((user: Express.User, cb) => cb(null, user));
  passport.deserializeUser((user: Express.User, cb) => cb(null, user));

  /* -------------------------------- ROUTES -------------------------------- */

  app.get("/api/login", (req, res, next) => {
    ensureStrategy(req.hostname);

    passport.authenticate(`replitauth:${req.hostname}`, {
      prompt: "login consent",
      scope: ["openid", "email", "profile", "offline_access"],
    })(req, res, next);
  });

  app.get("/api/callback", (req, res, next) => {
    ensureStrategy(req.hostname);

    passport.authenticate(`replitauth:${req.hostname}`, {
      successReturnToOrRedirect: "/",
      failureRedirect: "/api/login",
    })(req, res, next);
  });

  app.get("/api/logout", (req, res) => {
    req.logout(() => {
      res.redirect(
        client
          .buildEndSessionUrl(config, {
            client_id: process.env.REPL_ID!,
            post_logout_redirect_uri: `${req.protocol}://${req.hostname}`,
          })
          .href
      );
    });
  });
}

/* -------------------------------------------------------------------------- */
/*                           AUTH MIDDLEWARE                                   */
/* -------------------------------------------------------------------------- */

export const isAuthenticated: RequestHandler = async (req, res, next) => {
  const user = req.user as any;

  if (!req.isAuthenticated() || !user?.expires_at) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  const now = Math.floor(Date.now() / 1000);
  if (now <= user.expires_at) {
    return next();
  }

  if (!user.refresh_token) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  try {
    const config = await getOidcConfig();
    const tokenResponse = await client.refreshTokenGrant(
      config,
      user.refresh_token
    );

    updateUserSession(user, tokenResponse);
    return next();
  } catch (err) {
    return res.status(401).json({ message: "Unauthorized" });
  }
};