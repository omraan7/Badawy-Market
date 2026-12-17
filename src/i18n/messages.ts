import type { Locale } from "@/config/store.config";
import ar from "@messages/ar.json";
import en from "@messages/en.json";

export type Messages = typeof en;
const all: Record<Locale, Messages> = { ar, en };

export const getMessages = (locale: Locale): Messages => all[locale];

type Vars = Record<string, string | number>;

/** Translator: t("nav.home"), t("pagination.page", { page: 2 }). Falls back to the key. */
export function createT(messages: Messages) {
  return (key: string, vars?: Vars): string => {
    let value: unknown = messages;
    for (const part of key.split(".")) {
      value = typeof value === "object" && value !== null ? (value as Record<string, unknown>)[part] : undefined;
    }
    if (typeof value !== "string") return key;
    return vars ? value.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? `{${k}}`)) : value;
  };
}
export type T = ReturnType<typeof createT>;
