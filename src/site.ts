import { HOMES, MAIN, relocate } from "./hosts";

export const DOMAIN = (import.meta.env.SITE ?? MAIN).replace(/\/$/, "");
export const HOME_PRODUCT: string | null = HOMES[DOMAIN] ?? null;

export const LOCALES = ["en", "es"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";

export const AUTHOR = {
  name: "Mario Hidalgo",
  handle: "rgdevment",
  github: "https://github.com/rgment-dev",
  x: "https://x.com/rgdevment",
  bluesky: "https://bsky.app/profile/rgment.dev",
  mastodon: "https://mastodon.social/@rgdevment",
  reddit: "https://www.reddit.com/user/rgdevment/",
  coffee: "https://buymeacoffee.com/rgdevment",
  avatar: "https://rgment.dev/avatar-mario.webp",
  role: "Full-stack developer",
  about: "Full-stack developer in Chile working across backend, web and desktop, and building Tisty, TaBear and CoPanda, free and open source desktop apps for Windows and macOS.",
  knows: ["Full-stack development", "Software architecture", "Rust", "Java", "Node.js", "Go", "C++", "Kotlin", "Desktop applications", "Model Context Protocol"],
  alumniOf: "La Salle, Universitat Ramon Llull",
};

/// The GitHub account name is read from the profile address; `handle` is the name everywhere else.
export const GITHUB_LOGIN = new URL(AUTHOR.github).pathname.slice(1);

/// The English pages live at the root and Spanish under /es/, so a path is built once here
/// rather than in every template that needs to point at its twin.
function local(locale: Locale, path: string): string {
  const clean = path.replace(/^\/+|\/+$/g, "");
  const prefix = locale === DEFAULT_LOCALE ? "" : `/${locale}`;
  return `${prefix}/${clean}${clean ? "/" : ""}`;
}

export function href(locale: Locale, path = ""): string {
  return relocate(local(locale, path), HOME_PRODUCT);
}

export function mainHref(locale: Locale, path = ""): string {
  return `${MAIN}${local(locale, path)}`;
}

export function canonical(locale: Locale, path = ""): string {
  const to = href(locale, path);
  return to.startsWith("/") ? `${DOMAIN}${to}` : to;
}

export function appId(product: string): string {
  return `${canonical("en", product)}#app`;
}

export function appRef(product: { slug: string; name: string; subCategory?: string }) {
  return {
    "@id": appId(product.slug),
    "@type": "SoftwareApplication",
    name: product.name,
    applicationCategory: "UtilitiesApplication",
    ...(product.subCategory ? { applicationSubCategory: product.subCategory } : {}),
    url: canonical("en", product.slug),
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  };
}

export const PERSON_ID = `${MAIN}/#person`;
export const WEBSITE_ID = `${DOMAIN}/#website`;

export function withHome(locale: Locale, trail: [string, string][]): [string, string][] {
  if (HOME_PRODUCT) return trail;
  return [[locale === "es" ? "Inicio" : "Home", ""], ...trail];
}

export function longDate(date: string, locale: Locale): string {
  return new Date(date).toLocaleDateString(locale === "es" ? "es-CL" : "en-US", { year: "numeric", month: "long", day: "numeric" });
}

export function crumbs(locale: Locale, trail: [string, string][]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: withHome(locale, trail).map(([name, path], at) => ({
      "@type": "ListItem",
      position: at + 1,
      name,
      item: canonical(locale, path),
    })),
  };
}
