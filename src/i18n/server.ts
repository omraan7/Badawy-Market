import type { Locale } from "@/config/store.config";
import { createT, getMessages } from "./messages";

/** For Server Components: const t = getT(locale). */
export const getT = (locale: Locale) => createT(getMessages(locale));
