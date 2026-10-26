import express, { type Express } from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { env, webOrigins } from "./lib/platform/env.js";
import { restRateLimit } from "./lib/platform/rate-limit.js";
import { auditTrail } from "./middleware/audit.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { notFoundHandler, registerApiPrefixes } from "./middleware/notFound.js";
import { spaFallback } from "./middleware/spaFallback.js";
import { timestampOrdering } from "./middleware/timestamp.js";
import { getApiDiscovery } from "./controllers/discovery.controller.js";
import { authRouter } from "./routes/auth/index.js";
import { chatRouter } from "./routes/chat/index.js";
import { v1Router } from "./routes/index.js";

export function buildApp(): Express {
  const app = express();
  app.set("trust proxy", 1);
  app.disable("x-powered-by");

  const allowedOrigins = webOrigins();
  if (allowedOrigins.length > 0) {
    app.use((req, res, next) => {
      const origin = req.headers.origin;
      if (typeof origin === "string" && allowedOrigins.includes(origin)) {
        res.setHeader("Access-Control-Allow-Origin", origin);
        res.setHeader("Vary", "Origin");
        res.setHeader("Access-Control-Allow-Credentials", "true");
        res.setHeader(
          "Access-Control-Allow-Methods",
          "GET,POST,PUT,PATCH,DELETE,OPTIONS",
        );
        res.setHeader(
          "Access-Control-Allow-Headers",
          "content-type,authorization,cf-turnstile-response,x-edit-leases",
        );
      }
      if (req.method === "OPTIONS") {
        res.status(204).end();
        return;
      }
      next();
    });
  }

  app.get("/api/v1/health", (_req, res) => {
    res.json({ ok: true });
  });
  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });
  // Route visualization endpoint: exposes every real backend route & UI route map.
  app.get("/api/v1/controller", getApiDiscovery);
  app.get("/api/controller", getApiDiscovery);
  app.use("/api/v1/auth", authRouter);
  // Compatibility alias so existing Google OAuth Cloud Console redirect URIs continue to work.
  app.all("/api/auth/callback/google", (req, res, next) => {
    const q = req.url.indexOf("?");
    req.url = `/callback/google${q >= 0 ? req.url.slice(q) : ""}`;
    req.originalUrl = req.originalUrl.replace(
      "/api/auth/callback/google",
      "/api/v1/auth/callback/google",
    );
    authRouter(req, res, next);
  });
  app.use("/api/v1", chatRouter);

  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ extended: true }));

  app.use("/api", restRateLimit);

  registerApiPrefixes(["/api"]);
  app.use("/api/v1", timestampOrdering, auditTrail, v1Router);

  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  if (env.SERVE_WEB) {
    const webDist = path.resolve(__dirname, "../../web/dist");
    app.use(
      "/assets",
      express.static(path.join(webDist, "assets"), {
        index: false,
        maxAge: "1y",
        immutable: true,
      }),
    );
    app.use(express.static(webDist, { index: false, maxAge: 0 }));
  }

  app.use(notFoundHandler);
  if (env.SERVE_WEB) {
    app.get("/{*splat}", spaFallback);
  }
  app.use((_req, res) => res.status(404).json({ error: "Not found." }));

  app.use(errorHandler);
  return app;
}
