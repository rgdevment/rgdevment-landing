import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import { lastChanged } from "../content/guide";
import { GUIDES } from "../content/guides";
import { privacyPath } from "../content/privacy";
import { PRODUCTS } from "../content/products";
import { homeOf } from "../hosts";
import { type Entry, docEntries, fileLastMod, newestDate, policyLastMod, sitemap } from "../sitemap";

const STAYING = PRODUCTS.filter((p) => !homeOf(p.slug));
const NEWEST = newestDate(...GUIDES.map(lastChanged));
const PRICING_LASTMOD = fileLastMod(["src/components/PricingPage.astro", "src/pages/pricing/index.astro", "src/pages/es/precios/index.astro"], "2026-12-03");
const SUPPORT_LASTMOD = fileLastMod(["src/components/SupportPage.astro", "src/pages/support/index.astro", "src/pages/es/colaborar/index.astro"], "2026-11-12");

export const GET: APIRoute = async () => {
  const policies = STAYING.length ? await getCollection("privacy") : [];
  const entries: Entry[] = [
    { en: "", es: "", priority: "1.0", lastmod: NEWEST },
    ...STAYING.map((p) => ({ en: p.slug, es: p.slug, priority: "0.9", lastmod: NEWEST })),
    ...STAYING.map((p) => ({
      en: privacyPath("en", p.slug),
      es: privacyPath("es", p.slug),
      priority: "0.4",
      lastmod: policyLastMod(policies.find((one) => one.id === p.slug), NEWEST),
      textIn: "en" as const,
    })),
    { en: "guides", es: "guias", priority: "0.7", lastmod: NEWEST },
    { en: "pricing", es: "precios", priority: "0.8", lastmod: PRICING_LASTMOD },
    { en: "support", es: "colaborar", priority: "0.6", lastmod: SUPPORT_LASTMOD },
    ...GUIDES.map((g) => ({
      en: g.en.slug,
      es: g.es.slug,
      priority: "0.8",
      lastmod: lastChanged(g),
    })),
    ...(await docEntries()),
  ];
  return sitemap(entries);
};

export const prerender = true;
