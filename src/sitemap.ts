import { execFileSync } from "node:child_process";
import { getImage } from "astro:assets";
import { getCollection } from "astro:content";
import { isCalendarDate, parsePolicyUpdated, toIsoDate } from "../scripts/dates.mjs";
import { mp4DurationSeconds } from "../scripts/mp4-duration.mjs";
import { renderSitemapXml } from "../scripts/sitemap-xml.mjs";
import { docPath } from "./content/docs";
import { NEWS_PATH, homeStories, storyPath } from "./content/news";
import { homeOf } from "./hosts";
import { DOMAIN, LOCALES, canonical, type Locale } from "./site";

export { toIsoDate };

export type SitemapImage = { loc: string; title?: string; caption?: string };
export type SitemapVideo = {
  thumbnailLoc: string;
  title: string;
  description: string;
  contentLoc: string;
  duration?: number | null;
  publicationDate?: string;
};

export type Entry = {
  en: string;
  es: string;
  priority: string;
  lastmod: string;
  textIn?: Locale;
  images?: Partial<Record<Locale, SitemapImage[]>>;
  videos?: Partial<Record<Locale, SitemapVideo[]>>;
};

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
  const items = await Promise.all(
    stories.map(async (one) => {
      const lastmod = newestDate(one.date);
      const images: Partial<Record<Locale, SitemapImage[]>> = {};
      const videos: Partial<Record<Locale, SitemapVideo[]>> = {};

      for (const locale of LOCALES) {
        const { title, description, cover, video, shows } = one.article[locale].data;
        const caption = shows ?? description;
        if (cover) {
          const shared = await getImage({ src: cover, width: 1200, height: 630, fit: "cover", position: "top", format: "jpg" });
          images[locale] = [{ loc: shared.src, title, caption }];
        } else if (video) {
          images[locale] = [{ loc: `${video}-poster.webp`, title, caption }];
        }

        if (video) {
          videos[locale] = [
            {
              thumbnailLoc: `${video}-poster.webp`,
              title,
              description: caption,
              contentLoc: `${video}.mp4`,
              duration: mp4DurationSeconds(`./public${video}.mp4`),
              publicationDate: lastmod,
            },
          ];
        }
      }

      return {
        en: storyPath("en", one.page.en),
        es: storyPath("es", one.page.es),
        priority: "0.5",
        lastmod,
        ...(Object.keys(images).length ? { images } : {}),
        ...(Object.keys(videos).length ? { videos } : {}),
      };
    }),
  );

  return [{ en: NEWS_PATH.en, es: NEWS_PATH.es, priority: "0.6", lastmod: newestDate(stories[0].date) }, ...items];
}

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

const absoluteMedia = (src: string): string => new URL(src, DOMAIN).toString();

/// Every page is declared once per language, each one naming its twin, so the two versions are
/// read as the same page in two languages instead of as two pages saying the same thing. A guide
/// keeps a different slug in each language, which is why the pair travels together.
export function sitemap(entries: Entry[]): Response {
  const items = entries.flatMap((entry) => {
    if (!isCalendarDate(entry.lastmod)) throw new Error(`sitemap: invalid lastmod "${entry.lastmod}" for "${entry.en}"`);
    return (entry.textIn ? [entry.textIn] : LOCALES).map((locale: Locale) => ({
      loc: canonical(locale, entry[locale]),
      alternates: entry.textIn
        ? []
        : [
            ...LOCALES.map((other) => ({ hreflang: other, href: canonical(other, entry[other]) })),
            { hreflang: "x-default", href: canonical("en", entry.en) },
          ],
      lastmod: entry.lastmod,
      priority: entry.priority,
      images: entry.images?.[locale]?.map((one) => ({ ...one, loc: absoluteMedia(one.loc) })),
      videos: entry.videos?.[locale]?.map((one) => ({
        ...one,
        thumbnailLoc: absoluteMedia(one.thumbnailLoc),
        contentLoc: absoluteMedia(one.contentLoc),
      })),
    }));
  });

  return new Response(renderSitemapXml(items), {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
}
