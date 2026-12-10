import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import { HOME_EN as COPANDA_HOME_EN, HOME_ES as COPANDA_HOME_ES } from "../../../content/apps/copanda-home";
import { CHANGELOG_PATH, hasChangelog } from "../../../content/changelog";
import { COMPARE_PATH, comparisonOf } from "../../../content/compare";
import { github, type App } from "../../../content/github";
import { privacyPath } from "../../../content/privacy";
import { PRODUCTS, type Product, cap, shotSrc } from "../../../content/products";
import { latestRelease } from "../../../content/releases";
import { termsPath } from "../../../content/terms";
import { versusOf, versusPath } from "../../../content/versus";
import { variantsOf } from "../../../screens";
import { HOME_PRODUCT, type Locale } from "../../../site";
import { type SitemapImage, docEntries, fileLastMod, newestDate, newsEntries, policyLastMod, sitemap, toIsoDate } from "../../../sitemap";

const product = HOME_PRODUCT!;
const PRICING_LASTMOD = fileLastMod(
  ["src/components/PricingPage.astro", `src/content/apps/${product}.ts`, "src/sites/app/pages/pricing.astro", "src/sites/app/pages/es/precios.astro"],
  "2026-12-04",
);

function homeImages(owner: Product, locale: Locale): SitemapImage[] {
  const images: SitemapImage[] = [];
  const shot = shotSrc(owner, locale);
  if (shot && owner.shot) {
    images.push({ loc: shot, title: cap(owner.name), caption: owner.shot[locale] });
  }
  if (owner.slug === "copanda") {
    const slides = (locale === "es" ? COPANDA_HOME_ES : COPANDA_HOME_EN).screens.slides;
    for (const slide of slides) {
      images.push({ loc: slide.image, title: slide.title, caption: slide.alt });
    }
  } else if (owner[locale].screens) {
    for (const screen of owner[locale].screens) {
      const best = variantsOf(screen.image, "webp").at(-1)?.path;
      if (best) images.push({ loc: best, title: screen.title, caption: screen.alt });
    }
  }
  return images;
}

export const GET: APIRoute = async () => {
  const owner = PRODUCTS.find((one) => one.slug === product)!;
  const [release, privacyAll, termsAll, news, docs] = await Promise.all([
    latestRelease(owner),
    getCollection("privacy"),
    getCollection("terms"),
    newsEntries(),
    docEntries(product),
  ]);
  const releasedOn =
    toIsoDate(release?.date) ??
    toIsoDate((await github()).releases[product as App]?.date) ??
    newestDate(...docs.map((one) => one.lastmod), ...news.map((one) => one.lastmod), "2026-12-04");
  const privacyEntry = privacyAll.find((one) => one.id === product);
  const termsEntry = termsAll.find((one) => one.id === product);
  const comparison = comparisonOf(product);

  return sitemap([
    {
      en: product,
      es: product,
      priority: "1.0",
      lastmod: releasedOn,
      images: { en: homeImages(owner, "en"), es: homeImages(owner, "es") },
    },
    { en: privacyPath("en", product), es: privacyPath("es", product), priority: "0.4", lastmod: policyLastMod(privacyEntry, releasedOn), textIn: "en" as const },
    ...(termsEntry
      ? [{ en: termsPath("en", product), es: termsPath("es", product), priority: "0.3", lastmod: policyLastMod(termsEntry, releasedOn), textIn: "en" as const }]
      : []),
    { en: "pricing", es: "precios", priority: "0.5", lastmod: PRICING_LASTMOD },
    ...(hasChangelog(product)
      ? [{ en: CHANGELOG_PATH.en, es: CHANGELOG_PATH.es, priority: "0.5", lastmod: releasedOn, textIn: "en" as const }]
      : []),
    ...(comparison ? [{ en: COMPARE_PATH.en, es: COMPARE_PATH.es, priority: "0.6", lastmod: newestDate(comparison.updated, comparison.memory?.updated) }] : []),
    ...versusOf(product).map((one) => ({
      en: versusPath("en", one.slug),
      es: versusPath("es", one.slug),
      priority: "0.7",
      lastmod: newestDate(one.updated, comparison?.updated),
    })),
    ...news,
    ...docs,
  ]);
};

export const prerender = true;
