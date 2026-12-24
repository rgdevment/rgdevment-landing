export const MAIN = "https://rgment.dev";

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

/// The GitHub repository that holds each product's signed update feed on its `manifest` branch.
/// A repository rename is fixed by editing the line of that product, and nothing else.
export const REPOS: Record<string, string> = { tisty: "Tisty", tabear: "LinkUnbound", copanda: "CopyPaste" };

const FEEDS = "https://raw.githubusercontent.com/rgment-dev";

/// Where a product's update files really live.
export function feedOf(product: string): string {
  return `${FEEDS}/${REPOS[product]}/manifest`;
}

/// Fixed update addresses the apps ask first; a 302, so nothing stores the redirect and a rename needs no cache purge.
/// A product's own site serves `/update/*`; the main site serves `/update/<product>/*` and never goes through the product's domain,
/// because it is the fallback when that domain is lost.
export function updates(product: string | null): string {
  const own = (name: string, from: string) => `${from} ${feedOf(name)}/:splat 302`;
  if (product) return `${own(product, "/update/*")}\n`;
  return Object.keys(REPOS).map((name) => own(name, `/update/${name}/*`)).join("\n").concat("\n");
}

/// The GitHub repository of the ART annexes and the release `/art/<license>` downloads; a new owner or version is edited here only.
export const ART_REPO = "rgment-dev/ai-reciprocity-terms";
export const ART_RELEASE = "v1.0.1";

const ART_LICENSES: Record<string, string> = { agpl: "AGPL-3.0", gpl: "GPL-3.0", mit: "MIT" };

function artAnnex(license: string): string {
  const terms = ART_RELEASE.slice(1).split(".").slice(0, 2).join(".");
  return `https://raw.githubusercontent.com/${ART_REPO}/${ART_RELEASE}/annexes/ART-${terms}-${license}.md`;
}

/// Addresses printed in the annexes and typed in commands. All 302: `/art` will later be a page of its own.
export const ART_REDIRECTS: Record<string, string> = Object.fromEntries(
  [
    ["/art", `https://github.com/${ART_REPO}`],
    ...Object.entries(ART_LICENSES).map(([name, license]) => [`/art/${name}`, artAnnex(license)]),
  ].flatMap(([from, to]) => [
    [from, to],
    [`${from}/`, to],
  ]),
);

function artRules(): string {
  return Object.entries(ART_REDIRECTS).map(([from, to]) => `${from} ${to} 302\n`).join("");
}

/// Cloudflare Pages rules sending the main site's old pages of each moved product to its domain.
export function redirects(): string {
  const formers = Object.entries(FORMER).map(([old, product]) => [homeOf(product), old]);
  return updates(null) + artRules() + [...Object.entries(HOMES), ...formers]
    .flatMap(([domain, product]) => [
      `/${product} ${domain}/ 301`,
      `/${product}/* ${domain}/:splat 301`,
      `/es/${product} ${domain}/es/ 301`,
      `/es/${product}/* ${domain}/es/:splat 301`,
    ])
    .join("\n")
    .concat("\n");
}
