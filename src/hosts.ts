export const MAIN = "https://rgdevment.dev";

/// A product that owns a domain is its home page there, and everything else lives on the main site.
export const HOMES: Record<string, string> = {
  "https://www.tisty.app": "tisty",
  "https://www.tabear.app": "tabear",
  "https://www.copanda.app": "copanda",
};

/// A product that changed its name keeps its old address pointing at the new one.
const FORMER: Record<string, string> = { copypaste: "copanda", linkunbound: "tabear" };

/// Pages a product's own site keeps for itself, showing only that product.
const OWN = ["pricing", "precios", "compare", "comparar", "changelog", "novedades", "news", "noticias", "docs", "ayuda", "privacy", "privacidad", "terms", "terminos"];

export function homeOf(product: string): string | undefined {
  return Object.keys(HOMES).find((domain) => HOMES[domain] === product);
}

export function relocate(url: string, product: string | null): string {
  if (!product) return away(url);
  if (url.startsWith(`${MAIN}/`)) return relocate(url.slice(MAIN.length), product);
  if (!url.startsWith("/") || url.startsWith("//")) return url;
  const [, prefix = "", rest = ""] = url.match(/^(\/es(?=\/|$))?\/?(.*)$/) ?? [];
  const [, page = "", tail = ""] = rest.match(/^([^?#]*)(.*)$/) ?? [];
  if (OWN.includes(page.split("/")[0])) return url;
  if (page === "" || page === `${product}/` || page === product) return `${prefix}/${tail}`;
  if (page.startsWith(`${product}/`)) return `${prefix}/${page.slice(product.length + 1)}${tail}`;
  return away(`${MAIN}${url}`);
}

/// On the main site, a page of a product that owns a domain has moved there.
function away(url: string): string {
  const path = url.startsWith(`${MAIN}/`) ? url.slice(MAIN.length) : url;
  if (!path.startsWith("/") || path.startsWith("//")) return url;
  const named = path.match(/^(?:\/es(?=\/|$))?\/?([^/?#]*)/)?.[1] ?? "";
  const first = FORMER[named] ?? named;
  const home = first ? homeOf(first) : undefined;
  return home ? `${home}${relocate(path.replace(named, first), first)}` : url;
}

/// Pages renamed on every site; a 301 is what search engines follow, not a page that refreshes itself.
const RENAMED: Record<string, string> = { "/es/apoyar/": "/es/colaborar/" };

export function renamed(more: Record<string, string> = {}): string {
  return Object.entries({ ...RENAMED, ...more })
    .flatMap(([from, to]) => [`${from} ${to} 301`, `${from.replace(/\/$/, "")} ${to} 301`])
    .join("\n")
    .concat("\n");
}

/// Cloudflare Pages rules sending the main site's old pages of each moved product to its domain.
export function redirects(): string {
  const formers = Object.entries(FORMER).map(([old, product]) => [homeOf(product), old]);
  return [...Object.entries(HOMES), ...formers]
    .flatMap(([domain, product]) => [
      `/${product} ${domain}/ 301`,
      `/${product}/* ${domain}/:splat 301`,
      `/es/${product} ${domain}/es/ 301`,
      `/es/${product}/* ${domain}/es/:splat 301`,
    ])
    .join("\n")
    .concat("\n");
}
