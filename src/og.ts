import { OG_HEIGHT, OG_WIDTH } from "../scripts/og-card.mjs";
import type { Locale } from "./site";

export type OgImage = { src: string; width: number; height: number };

const ogImage = (slug: string): OgImage => ({ src: `/og/${slug}.png`, width: OG_WIDTH, height: OG_HEIGHT });

export function docCardSlug(product: string, page: string, locale: Locale): string {
  return `doc-${product}-${page || "index"}-${locale}`;
}

export function docCard(product: string, page: string, locale: Locale): OgImage {
  return ogImage(docCardSlug(product, page, locale));
}

export function compareCardSlug(locale: Locale): string {
  return `compare-${locale}`;
}

export function compareCard(locale: Locale): OgImage {
  return ogImage(compareCardSlug(locale));
}

export function versusCardSlug(rivalSlug: string, locale: Locale): string {
  return `compare-${rivalSlug}-${locale}`;
}

export function versusCard(rivalSlug: string, locale: Locale): OgImage {
  return ogImage(versusCardSlug(rivalSlug, locale));
}

export function pricingCardSlug(locale: Locale): string {
  return `pricing-${locale}`;
}

export function pricingCard(locale: Locale): OgImage {
  return ogImage(pricingCardSlug(locale));
}

export function supportCardSlug(locale: Locale): string {
  return `support-${locale}`;
}

export function supportCard(locale: Locale): OgImage {
  return ogImage(supportCardSlug(locale));
}

export function guidesIndexCardSlug(locale: Locale): string {
  return `guides-${locale}`;
}

export function guidesIndexCard(locale: Locale): OgImage {
  return ogImage(guidesIndexCardSlug(locale));
}

export function guideCardSlug(guideId: string, locale: Locale): string {
  return `guide-${guideId}-${locale}`;
}

export function guideCard(guideId: string, locale: Locale): OgImage {
  return ogImage(guideCardSlug(guideId, locale));
}
