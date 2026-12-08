import { mFallback, msg } from "gt-i18n";
import type { M } from "gt-i18n";

const language = (tag: string) => tag.split("-")[0]!.toLowerCase();

/**
 * "A, B, and C" in `locale`. Hermes ships without Intl.ListFormat, and Chromium's ICU lacks some
 * locales (uz) and formats them in English, so both join with `resolve` instead.
 */
export function formatConjunctionList(
  items: ReadonlyArray<string>,
  locale: string,
  resolve: M = mFallback,
): string {
  if (typeof Intl.ListFormat === "function") {
    const format = new Intl.ListFormat(locale, { type: "conjunction" });
    if (language(format.resolvedOptions().locale) === language(locale)) return format.format(items);
  }
  if (items.length <= 1) return items[0] ?? "";
  if (items.length === 2) {
    return resolve(
      msg({ context: "list of two" })`${{ first: items[0]! }} and ${{ second: items[1]! }}`,
    );
  }
  let list = resolve(
    msg({
      context: "last two items of a list of three or more",
    })`${{ first: items.at(-2)! }}, and ${{ last: items.at(-1)! }}`,
  );
  for (let index = items.length - 3; index >= 0; index -= 1) {
    list = resolve(
      msg({
        context: "an item followed by the rest of a list",
      })`${{ first: items[index]! }}, ${{ rest: list }}`,
    );
  }
  return list;
}
