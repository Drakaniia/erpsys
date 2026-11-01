import { Router } from "express";
import { getNextNavigation } from "../../controllers/discovery.controller.js";
import {
  getLaunch,
  getMyNotifications,
  getOverview,
  getStamp,
  updateStamp,
} from "../../controllers/me.controller.js";
import { requireSession, requireSurface } from "../../middleware/auth.js";

/**
 * `/api/v1` — paths owned by no single resource: launch, navigation, overview,
 * stamp, the notification bell.
 */
export const meRouter = Router();

const officer = [requireSession, requireSurface("officer")];

/**
 * `GET /api/v1/me/launch`
 * Access: session.
 * Use: boot the landing surface in one call; sent
 * `Cache-Control: private, no-store`.
 * Returns: `{ data: launch bundle + homeRoute + nextRoute + uiRoutes, _links }`.
 */
meRouter.get("/me/launch", requireSession, getLaunch);

/**
 * `GET /api/v1/me/navigation`
 * Access: public (returns login redirect when unauthenticated) or session.
 * Use: backend-owned next-page resolution (`?dest=&reason=`) so clients never hardcode role redirects.
 * Returns: `{ data: { authenticated, role, surface, hasProfile, nextRoute, homeRoute, wrongDoor, uiRoutes }, _links }`.
 */
meRouter.get("/me/navigation", getNextNavigation);

/**
 * `GET /api/v1/me/overview`
 * Access: session.
 * Use: the admin or officer console's first screen.
 * Returns: `{ data: overview }`.
 */
meRouter.get("/me/overview", requireSession, getOverview);

/**
 * `GET /api/v1/me/stamp`
 * Access: session + officer surface.
 * Use: the signature stamp this officer's verifications render.
 * Returns: `{ data: stamp }`.
 */
meRouter.get("/me/stamp", officer, getStamp);

/**
 * `PATCH /api/v1/me/stamp`
 * Access: session + officer surface.
 * Concurrency: timestamp ordering — optional body `ts`; stale → `409` `TS_ABORTED`.
 * Use: save it — body `{ name?, graphicUrl?, signatureUrl?, signatureUploadId? }`.
 * Returns: `{ data: stamp }`.
 */
meRouter.patch("/me/stamp", officer, updateStamp);

/**
 * `GET /api/v1/me/notifications`
 * Access: session.
 * Use: my notifications, newest first, capped at `NOTIFICATION_PAGE_SIZE`.
 * Returns: `{ data, page, pageSize, total }`.
 */
meRouter.get("/me/notifications", requireSession, getMyNotifications);
