import type { RequestHandler } from "express";
import { API_LINKS } from "../config/api-links.js";
import { canEnterSurface, landingSurfaceForRole, type SurfaceId } from "../config/roles.js";
import { outsideTransaction } from "../lib/db/timestamp-ordering.js";
import { getSession } from "../middleware/auth.js";
import { catchAsync } from "../middleware/catchAsync.js";
import { okOne } from "../middleware/http.js";
import { studentProfileStatus } from "../services/students.js";

// Backend-owned UI routes: clients (web, mobile, desktop) receive these from /api/v1 and /api/v1/me/launch
// instead of hardcoding role landing pages or redirect targets in frontend logic.
export const UI_ROUTES = {
  root: "/",
  login: "/login",
  register: "/login/register",
  forgotPassword: "/login/forgot-password",
  resetPassword: "/login/reset-password",
  loading: "/loading",
  authError: "/auth/error",
  completeProfile: "/complete-profile",
  accounts: "/settings/accounts",
  queue: "/queue",
  student: "/student",
  officer: "/officer",
  instructor: "/instructor",
  admin: "/admin",
} as const;

const ROUTE_BY_SURFACE: Record<SurfaceId, string> = {
  admin: UI_ROUTES.admin,
  officer: UI_ROUTES.officer,
  instructor: UI_ROUTES.instructor,
  student: UI_ROUTES.student,
};

function isInternalPath(path: string | null | undefined): path is string {
  if (!path || !path.startsWith("/") || path.startsWith("//") || path.startsWith("/\\")) {
    return false;
  }
  return !/^[a-z][a-z0-9+.-]*:/i.test(path.slice(1));
}

function surfaceForPath(path: string | null | undefined): SurfaceId | undefined {
  if (!isInternalPath(path)) return undefined;
  const prefix = new URL(path, "https://erpsys.invalid").pathname
    .toLowerCase()
    .split("/")[1];
  if (prefix === "queue") return "student";
  if (prefix === "student" || prefix === "officer" || prefix === "instructor" || prefix === "admin") {
    return prefix;
  }
  return undefined;
}

// Backend business logic: determine a user's default console route from their role.
export function resolveLandingRoute(role: string | null | undefined): string {
  return ROUTE_BY_SURFACE[landingSurfaceForRole(role)];
}

// Backend business logic: decide the exact next page a user should navigate to
// based on authentication, student profile completion, role authorization, and requested destination.
export function resolveNextRoute(input: {
  role?: string | null;
  hasProfile?: boolean;
  requestedDest?: string | null;
  reason?: string | null;
}): { nextRoute: string; homeRoute: string; wrongDoor: boolean } {
  const homeRoute = resolveLandingRoute(input.role);
  if (!input.role) {
    const params = new URLSearchParams();
    if (input.reason) params.set("reason", input.reason);
    if (isInternalPath(input.requestedDest)) params.set("dest", input.requestedDest);
    const loginUrl = params.size ? `${UI_ROUTES.login}?${params}` : UI_ROUTES.login;
    return { nextRoute: loginUrl, homeRoute: UI_ROUTES.login, wrongDoor: false };
  }
  if (input.role === "STUDENT" && input.hasProfile === false) {
    return { nextRoute: UI_ROUTES.completeProfile, homeRoute, wrongDoor: false };
  }
  const destSurface = surfaceForPath(input.requestedDest);
  const wrongDoor = !!(destSurface && !canEnterSurface(input.role, destSurface));
  const nextRoute =
    !wrongDoor && isInternalPath(input.requestedDest) ? input.requestedDest : homeRoute;
  return { nextRoute, homeRoute, wrongDoor };
}

// Controller: GET /api/v1 & GET /api/controller — visualizes every real backend route and UI route map.
export const getApiDiscovery: RequestHandler = (_req, res) => {
  okOne(
    res,
    {
      version: "v1",
      basePath: "/api/v1",
      authBasePath: "/api/v1/auth",
      uiRoutes: UI_ROUTES,
      routeCount: Object.keys(API_LINKS).length,
    },
    200,
    API_LINKS,
  );
};

// Controller: GET /api/v1/me/navigation — backend decides where the client navigates next.
export const getNextNavigation: RequestHandler = catchAsync(async (req, res) => {
  const session = await outsideTransaction(() => getSession(req));
  const dest = typeof req.query.dest === "string" ? req.query.dest : null;
  const reason = typeof req.query.reason === "string" ? req.query.reason : null;

  if (!session?.user) {
    const resolved = resolveNextRoute({ requestedDest: dest, reason: reason ?? "expired" });
    okOne(
      res,
      {
        authenticated: false,
        role: null,
        surface: null,
        hasProfile: null,
        ...resolved,
        uiRoutes: UI_ROUTES,
      },
      200,
      {
        self: { href: "/api/v1/me/navigation", method: "GET" },
        next: { href: resolved.nextRoute, method: "GET" },
        login: { href: UI_ROUTES.login, method: "GET" },
      },
    );
    return;
  }

  const user = session.user;
  const hasProfile =
    user.role === "STUDENT" ? (await studentProfileStatus(user.id)).hasProfile : true;
  const resolved = resolveNextRoute({
    role: user.role,
    hasProfile,
    requestedDest: dest,
  });

  okOne(
    res,
    {
      authenticated: true,
      role: user.role ?? null,
      surface: landingSurfaceForRole(user.role),
      hasProfile,
      ...resolved,
      uiRoutes: UI_ROUTES,
    },
    200,
    {
      self: { href: "/api/v1/me/navigation", method: "GET" },
      next: { href: resolved.nextRoute, method: "GET" },
      home: { href: resolved.homeRoute, method: "GET" },
    },
  );
});
