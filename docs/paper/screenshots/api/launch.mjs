// Starts the ERPSYS API on :3001 against a throwaway database with demo values only.
// Every key from the real .env is blanked first, so no real credential is loaded.
// Outgoing email (Brevo) is captured to mail.jsonl; Google & Cloudflare R2 calls are served by local stubs.
// Run from the repo root: apps/server/node_modules/.bin/tsx docs/paper/screenshots/api/launch.mjs
import { readFileSync, appendFileSync, writeFileSync } from "node:fs";
import http from "node:http";
import { fileURLToPath } from "node:url";

const here = new URL(".", import.meta.url);
const root = new URL("../../../../", import.meta.url);
const mailLog = fileURLToPath(new URL("mail.jsonl", here));
writeFileSync(mailLog, "");

try {
  for (const line of readFileSync(new URL(".env", root), "utf8").split(/\r?\n/)) {
    const key = /^([A-Z0-9_]+)=/.exec(line)?.[1];
    if (key) process.env[key] = "";
  }
} catch {}

// Local in-memory S3-compatible R2 stub on 127.0.0.1:3002 so @aws-sdk/client-s3 works end-to-end.
const r2Store = new Map();
const r2Server = http.createServer((req, res) => {
  const pathKey = new URL(req.url, "http://127.0.0.1:3002").pathname.replace(/^\/+/, "");
  const chunks = [];
  req.on("data", (c) => chunks.push(c));
  req.on("end", () => {
    const body = Buffer.concat(chunks);
    if (req.method === "PUT") {
      r2Store.set(pathKey, {
        body,
        contentType: req.headers["content-type"] || "application/octet-stream",
        etag: '"demo-etag-1"',
      });
      res.writeHead(200, { ETag: '"demo-etag-1"' });
      return res.end();
    }
    if (req.method === "HEAD") {
      const obj = r2Store.get(pathKey);
      if (!obj) {
        res.writeHead(404);
        return res.end();
      }
      res.writeHead(200, {
        "Content-Length": String(obj.body.length),
        "Content-Type": obj.contentType,
        ETag: obj.etag,
      });
      return res.end();
    }
    if (req.method === "GET") {
      const obj = r2Store.get(pathKey);
      if (!obj) {
        res.writeHead(404);
        return res.end();
      }
      res.writeHead(200, {
        "Content-Length": String(obj.body.length),
        "Content-Type": obj.contentType,
        ETag: obj.etag,
      });
      return res.end(obj.body);
    }
    if (req.method === "DELETE") {
      r2Store.delete(pathKey);
      res.writeHead(204);
      return res.end();
    }
    res.writeHead(405);
    res.end();
  });
});

await new Promise((resolve) => r2Server.listen(3002, "127.0.0.1", resolve));

Object.assign(process.env, {
  LOCAL_ONLY: "false",
  NODE_ENV: "development",
  PORT: "3001",
  SERVE_WEB: "false",
  DATABASE_URL: "mongodb://127.0.0.1:27019/erpsys_screens?replicaSet=rs0",
  BETTER_AUTH_SECRET: "demo-secret-for-paper-screenshots-0123456789",
  INTEGRATION_CREDENTIAL_KEY: "demo-integration-key-for-paper-screenshots-01",
  CALENDAR_TOKEN_KEY: "demo-calendar-key-for-paper-screenshots-0123",
  QUEUE_SHARE_SECRET: "demo-queue-share-secret-0123456789",
  BETTER_AUTH_URL: "http://localhost:5173",
  PUBLIC_SITE_URL: "http://localhost:5173",
  WEB_ORIGIN: "http://localhost:5173",
  ADMIN_EMAILS: "admin@buksu.edu.ph,registrar@buksu.edu.ph",
  SU_PIN: "482915",
  SU_EMAIL: "admin@buksu.edu.ph",
  BREVO_API_KEY: "demo-brevo-key",
  MAIL_FROM: "ERPSYS <no-reply@erpsys.test>",
  GOOGLE_CLIENT_ID: "erpsys-demo.apps.googleusercontent.com",
  GOOGLE_CLIENT_SECRET: "demo-google-secret",
  GOOGLE_FORMS_REFRESH_TOKEN: "demo-forms-refresh-token",
  R2_ENDPOINT: "http://127.0.0.1:3002",
  R2_BUCKET: "erpsys-demo",
  R2_ACCESS_KEY_ID: "demo-r2-access",
  R2_SECRET_ACCESS_KEY: "demo-r2-secret",
  R2_FORCE_PATH_STYLE: "true",
});

function demoIdToken(email, name) {
  const header = Buffer.from(JSON.stringify({ alg: "RS256", typ: "JWT" })).toString("base64url");
  const payload = Buffer.from(
    JSON.stringify({
      sub: "google-demo-sub-1",
      email,
      email_verified: true,
      name,
      aud: "erpsys-demo.apps.googleusercontent.com",
      iss: "https://accounts.google.com",
      exp: 1999999999,
    }),
  ).toString("base64url");
  return `${header}.${payload}.demo-sig`;
}

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json" },
  });
}

const realFetch = globalThis.fetch;
globalThis.fetch = async (input, init) => {
  const url = new URL(typeof input === "string" ? input : input.url ?? String(input));
  if (["localhost", "127.0.0.1"].includes(url.hostname)) return realFetch(input, init);
  if (url.hostname === "api.brevo.com") {
    appendFileSync(mailLog, init.body + "\n");
    return jsonResponse({ messageId: "captured" }, 201);
  }
  if (url.hostname === "oauth2.googleapis.com") {
    if (url.pathname === "/revoke") return jsonResponse({});
    const bodyText = String(init?.body ?? "");
    const isCal = bodyText.includes("calendar");
    const email = isCal ? "adviser@buksu.edu.ph" : "elena.google@student.buksu.edu.ph";
    const name = isCal ? "Maria Santos" : "Elena Google";
    return jsonResponse({
      access_token: "demo-google-access-token",
      refresh_token: "demo-google-refresh-token",
      expires_in: 3600,
      token_type: "Bearer",
      scope: "https://www.googleapis.com/auth/calendar.app.created openid email profile",
      id_token: demoIdToken(email, name),
    });
  }
  if (
    (url.hostname === "openidconnect.googleapis.com" && url.pathname.includes("userinfo")) ||
    (url.hostname === "www.googleapis.com" && url.pathname.includes("userinfo"))
  ) {
    return jsonResponse({
      sub: "google-demo-sub-elena-1",
      email: "elena.google@student.buksu.edu.ph",
      email_verified: true,
      name: "Elena Google",
      picture: null,
    });
  }
  if (url.hostname === "forms.googleapis.com") {
    if (url.pathname === "/v1/forms" && (init?.method ?? "GET") === "POST") {
      return jsonResponse({
        formId: "demo-profiling-form-id",
        responderUri: "https://docs.google.com/forms/d/e/demo-profiling-form-id/viewform",
      });
    }
    if (url.pathname.includes("/responses")) {
      return jsonResponse({
        responses: [
          {
            respondentEmail: "juan.delacruz@gmail.com",
            lastSubmittedTime: "2026-11-24T08:00:00Z",
            answers: {},
          },
        ],
      });
    }
    if (url.pathname.startsWith("/v1/forms/")) {
      return jsonResponse({ formId: "demo-profiling-form-id", items: [] });
    }
    return jsonResponse({});
  }
  if (url.hostname === "www.googleapis.com" && url.pathname.startsWith("/drive/v3/")) {
    return jsonResponse({ id: "demo-drive-perm-1" });
  }
  if (url.hostname === "www.googleapis.com" && url.pathname.startsWith("/calendar/v3/")) {
    if (url.pathname === "/calendar/v3/calendars" && (init?.method ?? "GET") === "POST") {
      return jsonResponse({ id: "demo-erpsys-calendar-id" });
    }
    if (url.pathname.includes("/events") && (init?.method ?? "GET") === "GET") {
      return jsonResponse({ items: [] });
    }
    return jsonResponse({ id: "demo-calendar-event-id" });
  }
  throw new Error(`[screenshots] external call refused: ${url.hostname}`);
};

await import(new URL("apps/server/src/index.ts", root).href);
