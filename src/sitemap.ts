import { execFileSync } from "node:child_process";
import { getCollection } from "astro:content";
import { isCalendarDate, parsePolicyUpdated, toIsoDate } from "../scripts/dates.mjs";
import { docPath } from "./content/docs";
import { NEWS_PATH, homeStories, storyPath } from "./content/news";
import { homeOf } from "./hosts";
import { LOCALES, canonical, type Locale } from "./site";

export { toIsoDate };

export type Entry = { en: string; es: string; priority: string; lastmod: string; textIn?: Locale };

export function newestDate(...dates: (string | null | undefined)[]): string {
  const valid = dates.map(toIsoDate).filter((one): one is string => one !== null).sort();
  const latest = valid.at(-1);
  if (!latest) throw new Error("sitemap: expected at least one valid YYYY-MM-DD date");
  return latest;
}

export function policyLastMod(entry: { data: { updated?: string }; body?: string } | undefined, fallback: string): string {
  return toIsoDate(entry?.data.updated) ?? parsePolicyUpdated(entry?.body) ?? fallback;
}

let fullHistory: boolean | null = null;

function hasFullGitHistory(): boolean {
  if (fullHistory !== null) return fullHistory;
  try {
    fullHistory =
      execFileSync("git", ["rev-parse", "--is-shallow-repository"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim() === "false";
  } catch {
    fullHistory = false;
  }
  return fullHistory;
}

/// Uses git commit history when available in a full checkout, falling back to a known date in shallow clones.
export function fileLastMod(paths: string[], fallback: string): string {
  if (!hasFullGitHistory()) return fallback;
  try {
    const out = execFileSync("git", ["log", "-1", "--format=%cs", "--", ...paths], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
    return isCalendarDate(out) ? out : fallback;
  } catch {
    return fallback;
  }
}

export async function newsEntries(): Promise<Entry[]> {
  const stories = await homeStories();
  if (!stories.length) return [];
  return [
    { en: NEWS_PATH.en, es: NEWS_PATH.es, priority: "0.6", lastmod: newestDate(stories[0].date) },
    ...stories.map((one) => ({ en: storyPath("en", one.page.en), es: storyPath("es", one.page.es), priority: "0.5", lastmod: newestDate(one.date) })),
  ];
}

const BREAK = "\n";

export async function docEntries(product?: string): Promise<Entry[]> {
  const all = await getCollection("docs", (one) => (product ? one.data.product === product : !homeOf(one.data.product)));
  const spanish = new Map(all.filter((one) => one.data.locale === "es").map((one) => [`${one.data.product}/${one.data.page}`, one]));
  return all
    .filter((one) => one.data.locale === "en" && one.data.twin !== null)
    .map((one) => {
      const twin = spanish.get(`${one.data.product}/${one.data.twin}`);
      return {
        en: docPath("en", one.data.product, one.data.page),
        es: docPath("es", one.data.product, one.data.twin!),
        priority: one.data.page ? "0.6" : "0.7",
        lastmod: newestDate(one.data.updated, twin?.data.updated),
      };
    });
}

/// Every page is declared once per language, each one naming its twin, so the two versions are
/// read as the same page in two languages instead of as two pages saying the same thing. A guide
/// keeps a different slug in each language, which is why the pair travels together.
export function sitemap(entries: Entry[]): Response {
  const urls = entries.flatMap((entry) => {
    if (!isCalendarDate(entry.lastmod)) throw new Error(`sitemap: invalid lastmod "${entry.lastmod}" for "${entry.en}"`);
    return (entry.textIn ? [entry.textIn] : LOCALES).map((locale: Locale) => {
      const alternates = (entry.textIn ? [] : LOCALES).map(
        (other) =>
          `    <xhtml:link rel="alternate" hreflang="${other}" href="${canonical(other, entry[other])}"/>`,
      ).join(BREAK);
      const rows = [
        "  <url>",
        `    <loc>${canonical(locale, entry[locale])}</loc>`,
        ...(entry.textIn ? [] : [alternates, `    <xhtml:link rel="alternate" hreflang="x-default" href="${canonical("en", entry.en)}"/>`]),
        `    <lastmod>${entry.lastmod}</lastmod>`,
        `    <priority>${entry.priority}</priority>`,
        "  </url>",
      ];
      return rows.join(BREAK);
    });
  }).join(BREAK);

  const body = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    urls,
    "</urlset>",
    "",
  ].join(BREAK);

  return new Response(body, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
}
