import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import { CHANGELOG_PATH, hasChangelog } from "../../../content/changelog";
import { COMPARE_PATH, comparisonOf } from "../../../content/compare";
import { github, type App } from "../../../content/github";
import { privacyPath } from "../../../content/privacy";
import { PRODUCTS } from "../../../content/products";
import { latestRelease } from "../../../content/releases";
import { termsPath } from "../../../content/terms";
import { versusOf, versusPath } from "../../../content/versus";
import { HOME_PRODUCT } from "../../../site";
import { docEntries, fileLastMod, newestDate, newsEntries, policyLastMod, sitemap, toIsoDate } from "../../../sitemap";

const product = HOME_PRODUCT!;
const PRICING_LASTMOD = fileLastMod(
  ["src/components/PricingPage.astro", `src/content/apps/${product}.ts`, "src/sites/app/pages/pricing.astro", "src/sites/app/pages/es/precios.astro"],
  "2026-12-04",
);

export const GET: APIRoute = async () => {
  const [release, privacyAll, termsAll, news, docs] = await Promise.all([
    latestRelease(PRODUCTS.find((one) => one.slug === product)!),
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
    { en: product, es: product, priority: "1.0", lastmod: releasedOn },
    { en: privacyPath("en", product), es: privacyPath("es", product), priority: "0.4", lastmod: policyLastMod(privacyEntry, releasedOn), textIn: "en" as const },
    ...(termsEntry
      ? [{ en: termsPath("en", product), es: termsPath("es", product), priority: "0.3", lastmod: policyLastMod(termsEntry, releasedOn), textIn: "en" as const }]
      : []),
    { en: "pricing", es: "precios", priority: "0.5", lastmod: PRICING_LASTMOD },
    ...(hasChangelog(product)
      ? [{ en: CHANGELOG_PATH.en, es: CHANGELOG_PATH.es, priority: "0.5", lastmod: releasedOn, textIn: "en" as const }]
      : []),
    ...(comparison ? [{ en: COMPARE_PATH.en, es: COMPARE_PATH.es, priority: "0.6", lastmod: comparison.updated }] : []),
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
