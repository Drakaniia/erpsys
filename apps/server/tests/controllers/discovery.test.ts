import http from "node:http";
import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import express from "express";
import { v1Router } from "../../src/routes/index.js";
import {
  getApiDiscovery,
  resolveLandingRoute,
  resolveNextRoute,
  UI_ROUTES,
} from "../../src/controllers/discovery.controller.js";
import { calendarCallback } from "../../src/controllers/calendar.controller.js";

describe("discovery controller & backend-owned navigation", () => {
  let server: http.Server;
  let baseUrl = "";

  beforeAll(async () => {
    const app = express();
    app.get("/api/controller", getApiDiscovery);
    app.get(
      "/test/calendar/callback",
      (req, _res, next) => {
        (req as unknown as { session: { user: { id: string; email: string; role: string } } }).session = {
          user: { id: "u1", email: "adv@buksu.edu.ph", role: "ENROLLMENT_ADVISER" },
        };
        next();
      },
      calendarCallback,
    );
    app.use("/api/v1", v1Router);
    await new Promise<void>((resolve) => {
      server = app.listen(0, "127.0.0.1", () => {
        const addr = server.address() as AddressInfo;
        baseUrl = `http://127.0.0.1:${addr.port}`;
        resolve();
      });
    });
  });

  afterAll(async () => {
    await new Promise<void>((resolve, reject) => {
      server.close((err) => (err ? reject(err) : resolve()));
    });
  });

  it("resolves landing and next routes from role and profile completion", () => {
    expect(resolveLandingRoute("ADMIN")).toBe(UI_ROUTES.admin);
    expect(resolveLandingRoute("SBO_OFFICER")).toBe(UI_ROUTES.officer);
    expect(resolveLandingRoute("ENROLLMENT_ADVISER")).toBe(UI_ROUTES.instructor);
    expect(resolveLandingRoute("STUDENT")).toBe(UI_ROUTES.student);

    // Unauthenticated users are directed to login with destination preserved.
    expect(resolveNextRoute({ requestedDest: "/student" }).nextRoute).toBe(
      "/login?dest=%2Fstudent",
    );
    // Incomplete student profiles are gated to /complete-profile on the backend.
    expect(
      resolveNextRoute({ role: "STUDENT", hasProfile: false, requestedDest: "/student" })
        .nextRoute,
    ).toBe(UI_ROUTES.completeProfile);
    // Wrong-door destinations fall back to the role's home route.
    expect(
      resolveNextRoute({ role: "STUDENT", hasProfile: true, requestedDest: "/admin" }),
    ).toMatchObject({ nextRoute: UI_ROUTES.student, wrongDoor: true });
  });

  it("exposes /api/v1 discovery and /api/controller with _links and uiRoutes", async () => {
    for (const path of ["/api/v1", "/api/controller"]) {
      const res = await fetch(`${baseUrl}${path}`);
      expect(res.status).toBe(200);
      const body = (await res.json()) as {
        data: { version: string; uiRoutes: Record<string, string> };
        _links: Record<string, { href: string; method: string }>;
      };
      expect(body.data.version).toBe("v1");
      expect(body.data.uiRoutes).toMatchObject({
        student: "/student",
        instructor: "/instructor",
        admin: "/admin",
      });
      expect(body._links["me.getLaunch"]).toEqual({
        href: "/api/v1/me/launch",
        method: "GET",
      });
      expect(body._links["me.getNavigation"]).toEqual({
        href: "/api/v1/me/navigation",
        method: "GET",
      });
      expect(body._links["chat.stream"]).toEqual({
        href: "/api/v1/chat/stream",
        method: "POST",
      });
      expect(body._links["auth.signInSocial"]).toEqual({
        href: "/api/v1/auth/sign-in/social",
        method: "POST",
      });
      expect(body._links["health"]).toEqual({
        href: "/api/v1/health",
        method: "GET",
      });
    }
  });

  it("returns JSON with redirectTo and _links for API callers on calendar callback, and 302 for browsers", async () => {
    const apiRes = await fetch(`${baseUrl}/test/calendar/callback?error=access_denied`, {
      headers: { Accept: "application/json" },
    });
    expect(apiRes.status).toBe(400);
    const apiBody = (await apiRes.json()) as {
      data: { status: string; redirectTo: string };
      _links: { redirect: { href: string; method: string } };
    };
    expect(apiBody.data).toEqual({
      status: "error",
      redirectTo: "/instructor?calendar=error",
    });
    expect(apiBody._links.redirect).toEqual({
      href: "/instructor?calendar=error",
      method: "GET",
    });

    const browserRes = await fetch(`${baseUrl}/test/calendar/callback?error=access_denied`, {
      headers: { Accept: "text/html" },
      redirect: "manual",
    });
    expect(browserRes.status).toBe(302);
    expect(browserRes.headers.get("location")).toBe("/instructor?calendar=error");
  });
});
