// The ONLY place that talks to the backend. Every feature "api.ts" file uses it.
// - In the browser it calls /api/v1/* on this site (proxied to the backend, cookie sent automatically).
// - On the server it calls the backend directly (API_URL).
import type { PaginationMeta, ValidationIssue } from "@/types/api";

const IS_SERVER = typeof window === "undefined";
const BASE = IS_SERVER
  ? `${(process.env.API_URL ?? "http://localhost:3000").replace(/\/+$/, "")}/api/v1`
  : "/api/v1";

export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public details?: ValidationIssue[],
  ) {
    super(message);
  }
}

type Query = Record<string, string | number | boolean | undefined | null>;

interface RequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  query?: Query;
  /** Plain object → JSON. FormData → multipart upload. */
  body?: unknown;
  /** Server only: the raw Cookie header to forward (used for admin calls made on the server). */
  cookie?: string;
  /** Server only: seconds to cache a public GET. Omit for no cache. */
  revalidate?: number;
}

interface Envelope<T> {
  success: boolean;
  data: T;
  meta?: PaginationMeta;
  error?: { code: string; message: string; details?: ValidationIssue[] };
}

const PUBLIC_AUTH_PATHS = ["/admin/auth/login", "/admin/auth/forgot-password", "/admin/auth/reset-password", "/admin/auth/logout"];

function buildUrl(path: string, query?: Query): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined && value !== null && value !== "") params.set(key, String(value));
  }
  const qs = params.toString();
  return `${BASE}${path}${qs ? `?${qs}` : ""}`;
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<Envelope<T>> {
  const { method = "GET", query, body, cookie, revalidate } = options;
  const headers: Record<string, string> = {};
  let payload: BodyInit | undefined;

  if (body instanceof FormData) {
    payload = body; // the browser sets the multipart boundary itself
  } else if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    payload = JSON.stringify(body);
  }
  if (cookie) headers.Cookie = cookie;
  // Browser calls rely on the httpOnly cookie only: ask the backend not to put the JWT in response bodies.
  if (!IS_SERVER) headers["X-Auth-Mode"] = "cookie";

  const init: RequestInit & { next?: { revalidate: number } } = { method, headers, body: payload };
  if (IS_SERVER && method === "GET" && revalidate) init.next = { revalidate };
  else init.cache = "no-store";

  let response: Response;
  try {
    response = await fetch(buildUrl(path, query), init);
  } catch {
    throw new ApiError(0, "NETWORK_ERROR", "Network error");
  }

  if (response.status === 204) return { success: true, data: undefined as T };

  let json: Envelope<T> | null = null;
  try {
    json = (await response.json()) as Envelope<T>;
  } catch {
    // not JSON (for example a platform error page)
  }

  if (!response.ok || !json?.success) {
    const error = json?.error;
    // An expired or invalid login cookie on an admin page: go back to the login page.
    if (!IS_SERVER && response.status === 401 && path.startsWith("/admin/") && !PUBLIC_AUTH_PATHS.includes(path)) {
      const lang = document.documentElement.lang || "ar";
      window.location.assign(`/${lang}/admin/login?expired=1`);
    }
    throw new ApiError(
      response.status,
      error?.code ?? "INTERNAL_ERROR",
      error?.message ?? `Request failed (${response.status})`,
      error?.details,
    );
  }
  return json;
}

/** Returns `data` of a normal response. */
export async function api<T>(path: string, options?: RequestOptions): Promise<T> {
  return (await request<T>(path, options)).data;
}

/** Returns `data` + `meta` of a paginated response. */
export async function apiList<T>(path: string, options?: RequestOptions): Promise<{ items: T[]; meta: PaginationMeta }> {
  const res = await request<T[]>(path, options);
  return {
    items: res.data,
    meta: res.meta ?? { page: 1, limit: res.data.length, total: res.data.length, totalPages: 1 },
  };
}

/** Awaits a promise without throwing: handy for page sections that may fail independently. */
export async function safe<T>(promise: Promise<T>): Promise<{ data?: T; error?: ApiError }> {
  try {
    return { data: await promise };
  } catch (error) {
    return { error: error instanceof ApiError ? error : new ApiError(500, "INTERNAL_ERROR", "Unexpected error") };
  }
}
