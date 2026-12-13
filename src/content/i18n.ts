export const locales = ["en", "hi"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

export const hasLocale = (value: string): value is Locale =>
  (locales as readonly string[]).includes(value);

/** A string in both languages. Hindi is our draft, pending native review (CN-52). */
export type L = { en: string; hi: string };

export const tr = (text: L, lang: Locale) => text[lang];

/** Swap the locale prefix of a path, keeping the rest. */
export function switchLocalePath(pathname: string, to: Locale) {
  const parts = pathname.split("/");
  if (parts.length > 1 && hasLocale(parts[1])) {
    parts[1] = to;
    return parts.join("/") || `/${to}`;
  }
  return `/${to}${pathname === "/" ? "" : pathname}`;
}

export const SITE_URL = process.env.SITE_URL ?? "http://localhost:3000";
