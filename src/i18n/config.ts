import en from "./en.json";
import th from "./th.json";

export type Locale = "en" | "th";

export const DEFAULT_LOCALE: Locale = "en";

export const locales: Record<Locale, typeof en> = { en, th };

type Leaves<T, Prefix extends string = ""> = {
  [K in keyof T]: T[K] extends Record<string, unknown>
    ? Leaves<T[K], `${Prefix}${K & string}.`>
    : `${Prefix}${K & string}`;
}[keyof T];

export type TranslationKey = Leaves<typeof en>;

export const t = (locale: Locale, key: TranslationKey): string => {
  const parts = key.split(".");
  let value: unknown = locales[locale];
  for (const part of parts) {
    if (typeof value !== "object" || value === null) return key;
    value = (value as Record<string, unknown>)[part];
  }
  return typeof value === "string" ? value : key;
};
