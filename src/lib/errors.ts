import { ApiError } from "@/lib/api";
import type { T } from "@/i18n/messages";

// Backend messages are English only, so we show a translated message by error code.
// For these codes the backend message is specific and useful, so it is appended.
const SHOW_BACKEND_MESSAGE = new Set(["CONFLICT", "BAD_REQUEST", "OTP_COOLDOWN"]);

export function getErrorMessage(error: unknown, t: T): string {
  if (!(error instanceof ApiError)) return t("errors.generic");
  const base = t(`errors.${error.code}`);
  const text = base === `errors.${error.code}` ? t("errors.generic") : base;
  return SHOW_BACKEND_MESSAGE.has(error.code) ? `${text} (${error.message})` : text;
}

/** Maps backend validation details ("body.price") to { price: "message" } for form fields. */
export function fieldErrors(error: unknown): Record<string, string> {
  const result: Record<string, string> = {};
  if (error instanceof ApiError && error.details) {
    for (const issue of error.details) {
      const key = issue.path.replace(/^(body|query|params)\./, "");
      if (!(key in result)) result[key] = issue.message;
    }
  }
  return result;
}
