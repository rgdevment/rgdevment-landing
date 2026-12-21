import type { Locale } from "../site";
import { COPANDA } from "./apps/copanda";
import { TABEAR } from "./apps/tabear";
import { TISTY } from "./apps/tisty";
import type { Product, Words } from "./apps/types";

export type * from "./apps/types";

/// The catalogue only lists the apps, in the order every page shows them; what each app says lives in its own file under `apps/`.
export const PRODUCTS: Product[] = [TISTY, TABEAR, COPANDA];

/// Product names are lower-case in running text; at the start of a title or heading they take a capital.
export function cap(name: string): string {
  return name.charAt(0).toUpperCase() + name.slice(1);
}

/// "Windows, macOS and Linux" in either language; British English leaves out the comma before "and".
export function platformsText(product: Pick<Product, "platforms">, locale: Locale): string {
  return new Intl.ListFormat(locale === "es" ? "es" : "en-GB", { type: "conjunction" }).format(product.platforms);
}

/// The minimum the app needs on each system.
export function requirementsOf(product: Product, locale: Locale): string[] {
  const es = locale === "es";
  const minimums = product.requires ?? product.systemRequirements;
  if (!minimums) return [];
  const later = es ? "o posterior" : "or later";
  const linux = product.systemRequirements?.linux?.[locale];
  return [`${minimums.windows} ${later}`, `${minimums.macos} ${later}`, ...(linux ? [`Linux ${es ? "en" : "in"} beta (${linux})`] : [])];
}

export function inkOf(product: Product): string {
  return `--ink: ${product.accent}; --ink-dark: ${product.accentDark}`;
}

export function words(product: Product, locale: Locale): Words {
  return locale === "es" ? product.es : product.en;
}

export function shotSrc(product: Product, locale: Locale): string | undefined {
  const shot = product.shot;
  return shot && (locale === "es" && shot.srcEs ? shot.srcEs : shot.src);
}

/// The hero cropped to the 1.91:1 card link previews expect, so they show it whole.
export function cardOf(product: Product, locale: Locale) {
  return product.shot && { src: `/og/${product.slug}-${locale}.png`, width: 1200, height: 630 };
}

export function releasesUrl(product: Product): string {
  return `${product.repo}/releases`;
}

const TAP = "rgdevment/tap";

/// Homebrew loads a tap that is not its own only once it is trusted, and the trust is the tap's, so every cask in it needs it.
export function brewSteps(product: Product): string[] {
  return product.cask ? [`brew tap ${TAP}`, `brew trust ${TAP}`, `brew install --cask ${product.cask}`] : [];
}

/// The command a person types: the short name, which winget resolves to the one package.
export function wingetCommand(product: Product): string | null {
  return product.winget ? `winget install ${product.winget}` : null;
}

/// The same install pinned to the exact package id, for scripts and agents that must not match anything else.
export function wingetExact(product: Product): string | null {
  return product.wingetId ? `winget install --id ${product.wingetId} -e` : null;
}

/// The package's manifests in winget-pkgs, laid out as manifests/<first letter>/<publisher>/<name>.
export function wingetManifestUrl(product: Product): string | null {
  if (!product.wingetId) return null;
  const path = product.wingetId.split(".").join("/");
  return `https://github.com/microsoft/winget-pkgs/tree/master/manifests/${product.wingetId[0].toLowerCase()}/${path}`;
}

export function storeUrl(product: Product): string | null {
  return product.storeId ? `https://apps.microsoft.com/detail/${product.storeId.toLowerCase()}` : null;
}
