import "server-only";
import { cookies } from "next/headers";
import { ApiError } from "@/lib/api";
import { getMe } from "./api";
import { AUTH_COOKIE } from "./constants";
import type { AdminIdentity } from "./types";


/** Server Components only: returns the logged-in admin, or null when there is no valid cookie. */
export async function getCurrentAdmin(): Promise<AdminIdentity | null> {
  const token = (await cookies()).get(AUTH_COOKIE)?.value;
  if (!token) return null;
  try {
    return await getMe(`${AUTH_COOKIE}=${token}`);
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return null;
    throw error;
  }
}
