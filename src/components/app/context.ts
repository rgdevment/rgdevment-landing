import { COMPARE_PATH, comparisonOf } from "../../content/compare";
import { docPath, docsOf } from "../../content/docs";
import { type Product, inkOf, releasesUrl, storeUrl, words } from "../../content/products";
import { installers, latestRelease, stars } from "../../content/releases";
import type { Locale } from "../../site";

export async function appContext(product: Product, locale: Locale) {
  const compared = comparisonOf(product.slug);
  const release = await latestRelease(product);
  const starCount = await stars(product);
  const docs = await docsOf(product.slug, locale);
  return {
    product,
    locale,
    es: locale === "es",
    t: words(product, locale),
    path: product.slug,
    accent: product.accent,
    ink: inkOf(product),
    compare: compared ? { label: compared[locale].heading, path: COMPARE_PATH[locale] } : null,
    store: storeUrl(product),
    releases: releasesUrl(product),
    licence: `${product.repo}/blob/main/LICENSE`,
    release,
    kit: installers(release),
    starCount,
    docs,
    docIndex: docPath(locale, product.slug),
  };
}

export type App = Awaited<ReturnType<typeof appContext>>;
