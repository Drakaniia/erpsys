import {
  QueryCache,
  QueryClient,
  skipToken,
  type UseMutationOptions,
  type UseQueryOptions,
} from "@tanstack/react-query";
import {
  ROUTES,
  hydrateRoutesFromDiscovery,
  type ClientRoute,
} from "./api-routes";
import { CACHE_MAX_AGE_MS } from "./perf/cache-policy";
import { requestStepUp, STEP_UP_REQUIRED } from "./auth/step-up";
import { notify } from "./notifications";
import { editLeaseHeader } from "./edit-leases";
import { rememberBackendNavigation } from "./auth/redirect";

export const TS_ABORTED = "TS_ABORTED";

export function shouldRetryQuery(failureCount: number, error: Error): boolean {
  if (failureCount >= 3 || error.name === "AbortError") return false;
  if (!(error instanceof ApiClientError)) return true;
  return error.status === 408 || error.status === 429 || error.status >= 500;
}

// The server's transaction timestamp for every record id the client has seen;
// edits send it back so a stale edit is aborted instead of overwriting.
const tsById = new Map<string, number>();
const tsByObject = new WeakMap<object, number>();
export function timestampOf(data: unknown): number | undefined {
  if (!data || typeof data !== "object") return undefined;
  const stamp = (data as { _editTs?: unknown })._editTs;
  return typeof stamp === "number" ? stamp : tsByObject.get(data);
}
export function recordTimestamp(id: string): number | undefined {
  return tsById.get(id);
}

export function rememberResponseTimestamps(
  data: unknown,
  generatedAt: string,
): void {
  const ts = Date.parse(generatedAt);
  if (Number.isFinite(ts)) rememberTs(data, ts);
}

function rememberTs(data: unknown, ts: number): void {
  if (data && typeof data === "object") tsByObject.set(data, ts);
  for (const row of Array.isArray(data) ? data : [data]) {
    if (!row || typeof row !== "object") continue;
    tsByObject.set(row, ts);
    (row as { _editTs?: number })._editTs = ts;
    const id =
      (row as { _id?: unknown; id?: unknown })._id ??
      (row as { id?: unknown }).id;
    if (id !== undefined && id !== null) tsById.set(String(id), ts);
    for (const nested of Object.values(row)) {
      if (nested && typeof nested === "object") rememberTs(nested, ts);
    }
  }
}

export type Procedure<I = unknown, O = unknown> = {
  input?: I;
  output?: O;
};
export type RestRouters = Record<
  string,
  Record<string, Procedure<unknown, unknown>>
>;
export type InputOf<_P> = any;
export type OutputOf<_P> = any;

export const queryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: (error) => {
      console.error(`Error: ${error.message}`);
    },
  }),
  defaultOptions: {
    queries: {
      // Entries must survive until the persisted-cache 24h cap, not the 5m
      // default — otherwise a quiet query is garbage-collected before it can
      // be written back.
      gcTime: CACHE_MAX_AGE_MS,
      retry: shouldRetryQuery,
    },
  },
});

export class ApiClientError extends Error {
  readonly status: number;
  /** The server's `data` payload — probe failures on a `422`, for example. */
  readonly data?: unknown;

  constructor(
    status: number,
    body: { error?: string; data?: unknown },
    fallback: string,
  ) {
    super(body.error ?? fallback);
    this.name = "ApiClientError";
    this.status = status;
    this.data = body.data;
  }
}

const ID_ALIASES = [
  "studentProfileId",
  "verificationId",
  "entryId",
  "enrollmentId",
  "uploadId",
  "requestId",
  "departmentId",
  "yearId",
  "academicYearId",
];

function buildPath(
  path: string,
  input: Record<string, unknown>,
): { path: string; rest: Record<string, unknown>; params: string[] } {
  const rest = { ...input };
  const params: string[] = [];
  const resolved = path.replace(/:([A-Za-z0-9_]+)/g, (_match, name: string) => {
    if (rest[name] === undefined && name === "id") {
      for (const alt of ID_ALIASES) {
        if (rest[alt] !== undefined && rest[alt] !== null) {
          rest[name] = rest[alt];
          delete rest[alt];
          break;
        }
      }
    }
    if (
      rest[name] === undefined &&
      name === "code" &&
      rest.stepCode !== undefined
    ) {
      rest[name] = rest.stepCode;
      delete rest.stepCode;
    }
    const value = rest[name];
    delete rest[name];
    params.push(String(value));
    return encodeURIComponent(String(value));
  });
  return { path: resolved, rest, params };
}

function toSearch(rest: Record<string, unknown>): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(rest)) {
    if (value === undefined || value === null) continue;
    if (Array.isArray(value)) {
      for (const item of value) params.append(key, String(item));
    } else {
      params.set(key, String(value));
    }
  }
  const query = params.toString();
  return query ? `?${query}` : "";
}

async function request(
  route: ClientRoute,
  input: unknown,
  signal?: AbortSignal,
): Promise<unknown> {
  try {
    return await send(route, input, signal);
  } catch (error) {
    if (
      error instanceof ApiClientError &&
      error.status === 409 &&
      (error.data as { code?: string } | undefined)?.code === TS_ABORTED
    ) {
      notify.error(
        "Save rejected: this record changed or a newer editor read it. Your draft is unchanged. Reload before retrying.",
      );
      throw error;
    }
    const locked =
      error instanceof ApiClientError &&
      error.status === 403 &&
      (error.data as { code?: string } | undefined)?.code === STEP_UP_REQUIRED;
    if (!locked) throw error;
    await requestStepUp(
      (error.data as { authenticatorReset?: boolean } | undefined)
        ?.authenticatorReset === true,
    );
    return send(route, input, signal);
  }
}

let discoveryPromise: Promise<void> | null = null;

// Hydrate client ROUTES and UI_ROUTES once from backend GET /api/v1 discovery (_links + uiRoutes)
// so the frontend never hardcodes API endpoints or next-page routes.
export function discoverRoutes(): Promise<void> {
  if (discoveryPromise) return discoveryPromise;
  discoveryPromise = (async () => {
    try {
      if (typeof fetch !== "function") return;
      const base = (
        (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? ""
      ).replace(/\/+$/, "");
      const res = await fetch(`${base}/api/v1`, {
        method: "GET",
        credentials: "include",
        headers: { accept: "application/json" },
      });
      if (!res.ok) return;
      const payload = (await res.json()) as {
        data?: { uiRoutes?: Record<string, string> };
        _links?: Record<string, { href?: string; method?: ClientRoute["method"] }>;
      };
      hydrateRoutesFromDiscovery(payload);
      if (payload.data?.uiRoutes) {
        rememberBackendNavigation({ uiRoutes: payload.data.uiRoutes });
      }
    } catch {
      // Discovery is best-effort in offline/unit-test environments; fallback route keys remain usable.
    }
  })();
  return discoveryPromise;
}

async function send(
  route: ClientRoute,
  input: unknown,
  signal?: AbortSignal,
): Promise<unknown> {
  // Ensure routes are hydrated from backend GET /api/v1 before resolving def.path/def.method.
  await discoverRoutes();
  signal?.throwIfAborted();
  const value = (input ?? {}) as Record<string, unknown>;
  const hasId = value.id !== undefined && value.id !== null;
  const def = route.update && hasId ? route.update : route;
  const { path, rest, params } = buildPath(def.path, value);
  if (route.serverTimestamp) delete rest.ts;
  if (def.method !== "GET" && rest.ts === undefined && !route.serverTimestamp) {
    const ts = params.map((p) => tsById.get(p)).find((t) => t !== undefined);
    if (ts !== undefined) rest.ts = ts;
  }
  const hasBody =
    def.method !== "GET" &&
    (def.method !== "DELETE" || Object.keys(rest).length > 0);
  const base = (
    (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? ""
  ).replace(/\/+$/, "");
  const url = base + (hasBody ? path : `${path}${toSearch(rest)}`);

  const response = await fetch(url, {
    method: def.method,
    credentials: "include",
    signal,
    headers:
      def.method === "GET"
        ? undefined
        : {
            ...(hasBody ? { "content-type": "application/json" } : {}),
            ...(!path.startsWith("/api/v1/presence")
              ? { "x-edit-leases": editLeaseHeader() }
              : {}),
          },
    body: hasBody ? JSON.stringify(rest) : undefined,
  });

  if (!response.ok) {
    let body: { error?: string; data?: unknown } = {};
    try {
      body = await response.json();
    } catch {
      // A non-JSON failure (proxy, gateway) still becomes an ApiClientError.
    }
    throw new ApiClientError(
      response.status,
      body,
      `Request failed (${response.status})`,
    );
  }

  const text = await response.text();
  const json: unknown = text ? JSON.parse(text) : undefined;
  if (json && typeof json === "object" && "data" in json) {
    const { ts, _links } = json as { ts?: unknown; _links?: unknown };
    if (typeof ts === "number")
      rememberTs((json as { data: unknown }).data, ts);
    if (route.list) return json;
    const data = (json as { data: unknown }).data;
    // Preserve HATEOAS _links on object payloads so callers can follow backend-returned links (e.g. authorize).
    if (
      _links &&
      typeof _links === "object" &&
      data &&
      typeof data === "object" &&
      !Array.isArray(data)
    ) {
      return { ...(data as Record<string, unknown>), _links };
    }
    return data;
  }
  return json;
}

type QueryOptions<I, O> = UseQueryOptions<O, Error, O, readonly unknown[]>;
type QueryExtras<I, O> = Omit<QueryOptions<I, O>, "queryKey" | "queryFn"> & {
  input?: I | typeof skipToken;
};
type MutationOptions<I, O> = Omit<
  UseMutationOptions<O, Error, I, unknown>,
  "mutationKey"
>;

type Leaf<I, O> = {
  queryKey: (input?: I) => readonly unknown[];
  queryOptions: (opts?: QueryExtras<I, O>) => QueryOptions<I, O>;
  mutationOptions: (opts?: MutationOptions<I, O>) => MutationOptions<I, O>;
  call: (input?: I) => Promise<O>;
};

type LeafFor<P> = Leaf<InputOf<P>, OutputOf<P>>;

type ApiShape = {
  [R in keyof RestRouters]: {
    [K in keyof RestRouters[R]]: LeafFor<RestRouters[R][K]>;
  };
};

function makeLeaf(
  base: readonly unknown[],
  route: ClientRoute,
): Leaf<unknown, unknown> {
  return {
    queryKey: (input?: unknown) => [...base, input],
    queryOptions: (opts) => {
      const { input, ...rest } = (opts ?? {}) as {
        input?: unknown;
      } & Record<string, unknown>;
      if (input === skipToken) {
        return {
          ...rest,
          enabled: false,
          queryKey: [...base, "skip"],
          queryFn: () => Promise.resolve(undefined),
        };
      }
      return {
        ...rest,
        queryKey: [...base, input],
        queryFn: ({ signal }) =>
          request(route, input, signal) as Promise<unknown>,
      };
    },
    mutationOptions: (opts) => ({
      ...(opts ?? {}),
      mutationFn: (input: unknown) => request(route, input),
    }),
    call: (input?: unknown) => request(route, input),
  } as Leaf<unknown, unknown>;
}

function buildApi(): ApiShape {
  const roles: Record<string, Record<string, Leaf<unknown, unknown>>> = {};
  for (const [role, procedures] of Object.entries(ROUTES)) {
    const leaves: Record<string, Leaf<unknown, unknown>> = {};
    for (const [proc, route] of Object.entries(procedures)) {
      leaves[proc] = makeLeaf([role, proc], route as ClientRoute);
    }
    roles[role] = leaves;
  }
  return roles as unknown as ApiShape;
}

export const api = buildApi();
