import { Router } from "express";
import {
  calendarCallback,
  connectCalendar,
  getCalendarStatus,
  removeCalendar,
  syncCalendar,
} from "../../controllers/calendar.controller.js";
import { slidingWindowRateLimit } from "../../lib/platform/rate-limit.js";
import {
  requireSession,
  requireSurface,
  type AuthedRequest,
} from "../../middleware/auth.js";

/**
 * `/api/v1` — an instructor's optional Google Calendar connection.
 */
export const calendarRouter = Router();

const instructor = [requireSession, requireSurface("instructor")];

const calendarLimit = slidingWindowRateLimit({
  windowMs: 60_000,
  max: 10,
  key: (req) => {
    const id = (req as AuthedRequest).session?.user?.id;
    return id ? `calendar:${id}` : null;
  },
  message: "Too many calendar requests — wait a minute, then retry.",
});

/**
 * `GET /api/v1/me/calendar`
 * Access: session + instructor surface.
 * Use: whether Calendar is available to me and how my connection is doing.
 * Returns: `{ data: { available, status, sync, googleEmail, lastSyncAt, lastError }, _links }`.
 */
calendarRouter.get("/me/calendar", instructor, getCalendarStatus);

/**
 * `GET /api/v1/me/calendar/connect`
 * Access: session + instructor surface.
 * Use: start the Google consent flow.
 * Returns: `{ data: { url }, _links }`; `412` while the integration is off.
 */
calendarRouter.get("/me/calendar/connect", instructor, calendarLimit, connectCalendar);

/**
 * `GET /api/v1/calendar/callback`
 * Access: session + instructor surface.
 * Use: Google's redirect target — query `code`, `state`.
 * Returns: JSON `{ data: { status, redirectTo }, _links }` for API clients, or `302` to `/instructor?calendar=connected|error` for browser tabs.
 */
calendarRouter.get("/calendar/callback", instructor, calendarLimit, calendarCallback);

/**
 * `POST /api/v1/me/calendar/sync`
 * Access: session + instructor surface.
 * Concurrency: timestamp ordering — optional body `ts`; stale → `409` `TS_ABORTED`.
 * Use: push my schedule to Google again, resetting the retry count.
 * Returns: `{ data: status, _links }`; `412` while the integration is off.
 */
calendarRouter.post("/me/calendar/sync", instructor, calendarLimit, syncCalendar);

/**
 * `DELETE /api/v1/me/calendar`
 * Access: session + instructor surface.
 * Concurrency: timestamp ordering — optional body `ts`; stale → `409` `TS_ABORTED`.
 * Use: disconnect — removes the mirrored calendar and the stored token; my
 * ERPSYS schedule stays.
 * Returns: `{ data: status, _links }`.
 */
calendarRouter.delete("/me/calendar", instructor, removeCalendar);
