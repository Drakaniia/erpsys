import type { RequestHandler } from "express";
import { z } from "zod";
import { NOTIFICATION_PAGE_SIZE } from "../config/constants.js";
import { ApiError } from "../config/errors.js";
import { sessionUser } from "../middleware/auth.js";
import { catchAsync } from "../middleware/catchAsync.js";
import { okList, okOne, parseBody } from "../middleware/http.js";
import { UserModel } from "../models/UserModel.js";
import { launch, listNotifications, overview, stamp } from "../services/me.js";
import { attachStamp } from "../services/storage.js";
import { resolveNextRoute, UI_ROUTES } from "./discovery.controller.js";

const stampBody = z.object({
  name: z.string().max(80).optional(),
  graphicUrl: z.string().url().max(1000).nullable().optional(),
  signatureUrl: z.string().url().max(1000).nullable().optional(),
  signatureUploadId: z.string().min(1).optional(),
});

// Controller: GET /api/v1/me/launch — bundles initial surface data plus backend-resolved nextRoute & _links.
export const getLaunch: RequestHandler = catchAsync(async (req, res) => {
  res.setHeader("Cache-Control", "private, no-store");
  res.setHeader("Vary", "Cookie");
  const user = sessionUser(req);
  const payload = await launch(user);

  // Backend business logic: derive the user's landing & next route from role + profile completion.
  const hasProfile =
    payload.surface === "student"
      ? (payload.data as { profileStatus?: { hasProfile?: boolean } })
          .profileStatus?.hasProfile
      : true;
  const { homeRoute, nextRoute } = resolveNextRoute({
    role: user.role,
    hasProfile,
  });

  okOne(
    res,
    {
      ...payload,
      homeRoute,
      nextRoute,
      uiRoutes: UI_ROUTES,
    },
    200,
    {
      self: { href: "/api/v1/me/launch", method: "GET" },
      next: { href: nextRoute, method: "GET" },
      home: { href: homeRoute, method: "GET" },
      navigation: { href: "/api/v1/me/navigation", method: "GET" },
    },
  );
});

// Controller: GET /api/v1/me/overview — admin or officer console summary.
export const getOverview: RequestHandler = catchAsync(async (req, res) => {
  okOne(res, await overview(sessionUser(req).role));
});

// Controller: GET /api/v1/me/stamp — officer verification signature stamp.
export const getStamp: RequestHandler = catchAsync(async (req, res) => {
  okOne(res, await stamp(sessionUser(req).id));
});

// Controller: PATCH /api/v1/me/stamp — update officer verification signature stamp.
export const updateStamp: RequestHandler = catchAsync(async (req, res) => {
  const userId = sessionUser(req).id;
  const input = parseBody(stampBody, req);
  if (input.signatureUploadId) {
    await attachStamp(sessionUser(req), input.signatureUploadId);
  }
  const patch: Record<string, string | null> = {};
  if (input.name !== undefined) patch["stampName"] = input.name;
  if (input.graphicUrl !== undefined) {
    patch["stampGraphicUrl"] = input.graphicUrl;
  }
  if (input.signatureUrl !== undefined) {
    patch["stampSignatureUrl"] = input.signatureUrl;
  }
  if (input.signatureUploadId) {
    patch["stampSignatureUploadId"] = input.signatureUploadId;
  }
  if (
    Object.keys(patch).length > 0 &&
    !(await UserModel.patchById(userId, patch))
  ) {
    throw new ApiError("NOT_FOUND", { message: "User not found." });
  }
  okOne(res, await stamp(userId));
});

// Controller: GET /api/v1/me/notifications — current user's notification list.
export const getMyNotifications: RequestHandler = catchAsync(async (req, res) => {
  const rows = await listNotifications(sessionUser(req).id);
  okList(res, rows, 1, NOTIFICATION_PAGE_SIZE, rows.length);
});
