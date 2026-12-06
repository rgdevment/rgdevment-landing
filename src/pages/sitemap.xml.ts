import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import { APPS, type App } from "../content/github";
import { lastChanged } from "../content/guide";
import { GUIDES } from "../content/guides";
import { PORTFOLIO } from "../content/portfolio";
import { privacyPath } from "../content/privacy";
import { PRODUCTS, cap } from "../content/products";
import { homeOf } from "../hosts";
import { guideCard, guidesIndexCard, pricingCard } from "../og";
import { AUTHOR, type Locale } from "../site";
import { type Entry, type SitemapImage, docEntries, fileLastMod, newestDate, policyLastMod, sitemap } from "../sitemap";

const STAYING = PRODUCTS.filter((p) => !homeOf(p.slug));
const NEWEST = newestDate(...GUIDES.map(lastChanged));
const PRICING_LASTMOD = fileLastMod(["src/components/PricingPage.astro", "src/pages/pricing/index.astro", "src/pages/es/precios/index.astro"], "2026-12-03");
const SUPPORT_LASTMOD = fileLastMod(["src/components/SupportPage.astro", "src/pages/support/index.astro", "src/pages/es/colaborar/index.astro"], "2026-11-12");

function homeImages(locale: Locale): SitemapImage[] {
  const es = locale === "es";
  return [
    {
      loc: "/avatar-mario.webp",
      title: AUTHOR.name,
      caption: `${AUTHOR.name} — ${PORTFOLIO[locale].role}`,
    },
    ...APPS.map((app: App) => {
      const product = PRODUCTS.find((one) => one.slug === app)!;
      return {
        loc: `/${app}-social${es ? "-es" : ""}-1280.webp`,
        title: cap(product.name),
        caption: PORTFOLIO[locale].projects.shotAlt[app],
      };
    }),
  ];
}

export const GET: APIRoute = async () => {
  const policies = STAYING.length ? await getCollection("privacy") : [];
  const entries: Entry[] = [
    { en: "", es: "", priority: "1.0", lastmod: NEWEST, images: { en: homeImages("en"), es: homeImages("es") } },
    ...STAYING.map((p) => ({ en: p.slug, es: p.slug, priority: "0.9", lastmod: NEWEST })),
    ...STAYING.map((p) => ({
      en: privacyPath("en", p.slug),
      es: privacyPath("es", p.slug),
      priority: "0.4",
      lastmod: policyLastMod(policies.find((one) => one.id === p.slug), NEWEST),
      textIn: "en" as const,
    })),
    {
      en: "guides",
      es: "guias",
      priority: "0.7",
      lastmod: NEWEST,
      images: {
        en: [{ loc: guidesIndexCard("en").src, title: "Guides: browsers, clipboard and notes on Windows and macOS" }],
        es: [{ loc: guidesIndexCard("es").src, title: "Guías: navegadores, portapapeles y notas en Windows y macOS" }],
      },
    },
    {
      en: "pricing",
      es: "precios",
      priority: "0.8",
      lastmod: PRICING_LASTMOD,
      images: {
        en: [{ loc: pricingCard("en").src, title: "Pricing: every app free, with no small print" }],
        es: [{ loc: pricingCard("es").src, title: "Precios: todas las aplicaciones gratis, sin letra pequeña" }],
      },
    },
    { en: "support", es: "colaborar", priority: "0.6", lastmod: SUPPORT_LASTMOD },
    ...GUIDES.map((g) => ({
      en: g.en.slug,
      es: g.es.slug,
      priority: "0.8",
      lastmod: lastChanged(g),
      images: {
        en: [{ loc: guideCard(g.id, "en").src, title: g.en.title, caption: g.en.description }],
        es: [{ loc: guideCard(g.id, "es").src, title: g.es.title, caption: g.es.description }],
      },
    })),
    ...(await docEntries()),
  ];
  return sitemap(entries);
};

export const prerender = true;
