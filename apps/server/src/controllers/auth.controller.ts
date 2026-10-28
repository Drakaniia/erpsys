import { toNodeHandler } from "better-auth/node";
import type { RequestHandler } from "express";
import { auth } from "../config/auth.js";
import { wantsJson } from "../middleware/http.js";

const betterAuth = toNodeHandler(auth) as unknown as RequestHandler;

function hasRedirectError(location: string): boolean {
  try {
    const url = new URL(location, "http://localhost");
    return url.searchParams.has("error");
  } catch {
    return location.includes("error=");
  }
}

// Controller: /api/v1/auth/* — delegates to Better Auth, converting 3xx redirects into JSON { redirectTo, _links }
// when called by non-HTML API clients (mobile, desktop, Thunder Client) so clients never rely on blind 302s.
export const handleBetterAuth: RequestHandler = (req, res, next) => {
  if (!wantsJson(req)) {
    betterAuth(req, res, next);
    return;
  }

  let interceptedHead: { statusCode: number } | null = null;
  const origWriteHead = res.writeHead.bind(res);
  const origEnd = res.end.bind(res);

  res.writeHead = ((
    statusCode: number,
    statusMessageOrHeaders?: string | Record<string, unknown>,
    maybeHeaders?: Record<string, unknown>,
  ) => {
    const headers =
      typeof statusMessageOrHeaders === "object"
        ? statusMessageOrHeaders
        : maybeHeaders;
    if (headers) {
      for (const [key, value] of Object.entries(headers)) {
        if (value !== undefined) res.setHeader(key, value as string | string[]);
      }
    }
    res.statusCode = statusCode;
    if (statusCode >= 300 && statusCode < 400) {
      interceptedHead = { statusCode };
      return res;
    }
    return origWriteHead(
      statusCode,
      ...(typeof statusMessageOrHeaders === "string"
        ? [statusMessageOrHeaders]
        : []),
    );
  }) as typeof res.writeHead;

  res.end = ((
    chunk?: unknown,
    encoding?: BufferEncoding | (() => void),
    cb?: () => void,
  ) => {
    const location = res.getHeader("location");
    const statusCode = interceptedHead?.statusCode ?? res.statusCode;
    if (
      statusCode >= 300 &&
      statusCode < 400 &&
      typeof location === "string" &&
      location.length > 0
    ) {
      res.removeHeader("location");
      res.removeHeader("content-length");
      const isError = hasRedirectError(location);
      const nextStatus = isError ? 400 : 200;
      const payload = JSON.stringify({
        data: {
          status: isError ? "error" : "redirect",
          redirectTo: location,
        },
        _links: {
          self: { href: req.originalUrl, method: req.method },
          redirect: { href: location, method: "GET" },
        },
      });
      res.statusCode = nextStatus;
      res.setHeader("content-type", "application/json; charset=utf-8");
      if (interceptedHead) {
        origWriteHead(nextStatus);
      }
      return origEnd(payload, "utf-8");
    }

    if (interceptedHead) {
      origWriteHead(interceptedHead.statusCode);
    }
    return origEnd(
      chunk as never,
      encoding as BufferEncoding,
      cb as () => void,
    );
  }) as typeof res.end;

  betterAuth(req, res, next);
};
