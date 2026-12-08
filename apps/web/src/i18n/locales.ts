import { resolveLocale } from "@t3tools/client-runtime/locales";

import gtConfig from "../../gt.config.json";

export const DEFAULT_LOCALE = gtConfig.defaultLocale;
export const SUPPORTED_LOCALES: ReadonlyArray<string> = [DEFAULT_LOCALE, ...gtConfig.locales];

export function resolveWebLocaleSelection(
  language: string,
  browserLocales: ReadonlyArray<string>,
  // Packaged desktop pins `navigator.languages` to en-US; the OS list matches the native menus.
  systemLocales: ReadonlyArray<string> = [],
) {
  const catalogLocale = resolveLocale(
    language,
    systemLocales.length > 0 ? systemLocales : browserLocales,
    SUPPORTED_LOCALES,
    DEFAULT_LOCALE,
  );
  // Undefined formats with the host locale: "system", and English over a regional English browser.
  const keepEnglishRegion =
    language === DEFAULT_LOCALE && /^en(?:-|$)/i.test(browserLocales[0] ?? "");
  const formattingLocale =
    language === catalogLocale && !keepEnglishRegion && hasDateData(language)
      ? language
      : undefined;
  return { catalogLocale, formattingLocale };
}

// Chromium's ICU (Chrome, Electron) has no month names for some locales (uz) and prints "M01";
// those format with the host locale instead.
function hasDateData(locale: string): boolean {
  const month = new Intl.DateTimeFormat(locale, { month: "short", timeZone: "UTC" }).format(0);
  return !/^M\d/.test(month);
}
