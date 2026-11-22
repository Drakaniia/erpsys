import type { RequestHandler } from "express";
import { z } from "zod";
import { sessionUser } from "../middleware/auth.js";
import { catchAsync } from "../middleware/catchAsync.js";
import { okOne, wantsJson } from "../middleware/http.js";
import {
  beginCalendarConnect,
  calendarStatus,
  disconnectCalendar,
  finishCalendarConnect,
  resyncCalendar,
} from "../services/calendar.js";
import { UI_ROUTES } from "./discovery.controller.js";

const callbackQuery = z.object({
  code: z.string().min(1).max(2048).optional(),
  state: z.string().min(1).max(2048).optional(),
  error: z.string().max(200).optional(),
});

// Controller: GET /api/v1/me/calendar — instructor Google Calendar status + RESTful _links.
export const getCalendarStatus: RequestHandler = catchAsync(async (req, res) => {
  okOne(res, await calendarStatus(sessionUser(req).id), 200, {
    self: { href: "/api/v1/me/calendar", method: "GET" },
    connect: { href: "/api/v1/me/calendar/connect", method: "GET" },
    sync: { href: "/api/v1/me/calendar/sync", method: "POST" },
    disconnect: { href: "/api/v1/me/calendar", method: "DELETE" },
  });
});

// Controller: GET /api/v1/me/calendar/connect — returns Google OAuth URL + hypermedia _links.
export const connectCalendar: RequestHandler = catchAsync(async (req, res) => {
  const result = await beginCalendarConnect(sessionUser(req).id);
  okOne(res, result, 200, {
    self: { href: "/api/v1/me/calendar/connect", method: "GET" },
    authorize: { href: result.url, method: "GET" },
    callback: { href: "/api/v1/calendar/callback", method: "GET" },
    calendar: { href: "/api/v1/me/calendar", method: "GET" },
  });
});

// Controller: GET /api/v1/calendar/callback — backend decides target redirect (/instructor?calendar=...).
// Returns JSON with redirectTo + _links for API/mobile/desktop callers, or 302 for browser OAuth tabs.
export const calendarCallback: RequestHandler = catchAsync(async (req, res) => {
  const userId = sessionUser(req).id;
  const query = callbackQuery.safeParse(req.query);
  let outcome: "connected" | "error" = "error";
  if (query.success && query.data.code && query.data.state) {
    try {
      await finishCalendarConnect(userId, {
        code: query.data.code,
        state: query.data.state,
      });
      outcome = "connected";
    } catch {
      outcome = "error";
    }
  }

  // Backend business logic: own the next-page destination after calendar OAuth completes.
  const redirectTo = `${UI_ROUTES.instructor}?calendar=${outcome}`;
  if (wantsJson(req)) {
    okOne(
      res,
      { status: outcome, redirectTo },
      outcome === "connected" ? 200 : 400,
      {
        self: { href: "/api/v1/calendar/callback", method: "GET" },
        redirect: { href: redirectTo, method: "GET" },
        calendar: { href: "/api/v1/me/calendar", method: "GET" },
        connect: { href: "/api/v1/me/calendar/connect", method: "GET" },
      },
    );
    return;
  }
  res.redirect(redirectTo);
});

// Controller: POST /api/v1/me/calendar/sync — trigger manual calendar resync.
export const syncCalendar: RequestHandler = catchAsync(async (req, res) => {
  okOne(res, await resyncCalendar(sessionUser(req).id), 200, {
    self: { href: "/api/v1/me/calendar/sync", method: "POST" },
    calendar: { href: "/api/v1/me/calendar", method: "GET" },
  });
});

// Controller: DELETE /api/v1/me/calendar — disconnect Google Calendar.
export const removeCalendar: RequestHandler = catchAsync(async (req, res) => {
  const userId = sessionUser(req).id;
  await disconnectCalendar(userId, true);
  okOne(res, await calendarStatus(userId), 200, {
    self: { href: "/api/v1/me/calendar", method: "DELETE" },
    connect: { href: "/api/v1/me/calendar/connect", method: "GET" },
  });
});
