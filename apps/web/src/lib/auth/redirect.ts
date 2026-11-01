import { UI_ROUTES, type UiRouteKey } from "$lib/api-routes";
import { landingSurfaceForRole } from "$lib/domain/roles";
import type { SurfaceId } from "$lib/domain/roles";
import { isInternalPath } from "./completion-gate";

let backendNavigation: {
  homeRoute?: string;
  nextRoute?: string;
} = {};

// Hydrated from backend GET /api/v1/me/launch or GET /api/v1/me/navigation so the backend owns next-page routing.
export function rememberBackendNavigation(nav: {
  homeRoute?: string;
  nextRoute?: string;
  uiRoutes?: Record<string, string>;
}): void {
  if (typeof nav.homeRoute === "string") {
    backendNavigation.homeRoute = nav.homeRoute;
  }
  if (typeof nav.nextRoute === "string") {
    backendNavigation.nextRoute = nav.nextRoute;
  }
  if (nav.uiRoutes) {
    for (const [key, value] of Object.entries(nav.uiRoutes)) {
      if (key in UI_ROUTES && typeof value === "string") {
        UI_ROUTES[key as UiRouteKey] = value;
      }
    }
  }
}

export function clearBackendNavigation(): void {
  backendNavigation = {};
}

// Resolve a UI route from backend-hydrated UI_ROUTES instead of hardcoding path strings in components.
export function uiRoute(key: UiRouteKey): string {
  return UI_ROUTES[key];
}

// Returns backend-resolved nextRoute when available (already accounts for student profile completion & role).
export function backendNextRoute(): string | undefined {
  return backendNavigation.nextRoute;
}

// Returns backend-resolved homeRoute when available; falls back to hydrated UI_ROUTES while launch is pending.
export function homeRouteForRole(role: string | undefined | null): string {
  if (backendNavigation.homeRoute) return backendNavigation.homeRoute;
  const surface = landingSurfaceForRole(role);
  return UI_ROUTES[surface];
}

export function surfaceForAppPath(path: string | null): SurfaceId | undefined {
  if (!path || !isInternalPath(path)) return;
  const url = new URL(path, "https://erpsys.invalid");
  if (url.origin !== "https://erpsys.invalid") return;
  const prefix = url.pathname.toLowerCase().split("/")[1];
  switch (prefix) {
    case "queue":
      return "student";
    case "student":
    case "officer":
    case "instructor":
    case "admin":
      return prefix;
  }
}
