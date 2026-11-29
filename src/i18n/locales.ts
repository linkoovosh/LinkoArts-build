// The languages the window speaks: English and Russian. Keep in step with `Locale` in
// src-tauri/src/i18n.rs, which matches system languages the same way.

export const LOCALES = ["en", "ru"] as const

export type Locale = (typeof LOCALES)[number]

/** Each language's name in itself, as a language menu shows it. */
export const LOCALE_NAMES: Record<Locale, string> = {
  en: "English",
  ru: "Русский",
}

export function isLocale(tag: unknown): tag is Locale {
  return typeof tag === "string" && (LOCALES as readonly string[]).includes(tag)
}

/** The closest language for a BCP 47 tag ("ru-RU", "en-GB"). Null when none fits. */
export function matchLocale(tag: string): Locale | null {
  const parts = tag.trim().toLowerCase().replace(/_/g, "-").split("-")
  if (parts[0] === "en") return "en"
  if (parts[0] === "ru") return "ru"
  return null
}

/** The first of the system's languages the window speaks, else English. */
export function systemLocale(languages: readonly string[] = typeof navigator === "undefined" ? [] : navigator.languages): Locale {
  for (const tag of languages) {
    const locale = matchLocale(tag)
    if (locale) return locale
  }
  return "en"
}
