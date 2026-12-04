import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const SITES = [
  { name: "rgment", dir: "dist", domain: "https://rgment.dev", allowDocsAssets: false },
  { name: "tisty", dir: "dist-tisty", domain: "https://www.tisty.app", allowDocsAssets: true },
  { name: "tabear", dir: "dist-tabear", domain: "https://www.tabear.app", allowDocsAssets: true },
  { name: "copanda", dir: "dist-copanda", domain: "https://www.copanda.app", allowDocsAssets: true },
];

function walkFiles(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkFiles(full));
    else out.push(full);
  }
  return out;
}

function parseRedirectSources(text) {
  const sources = new Set();
  const temporary = [];
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const [from, , code = "301"] = line.split(/\s+/);
    if (from && !from.includes("*")) sources.add(from);
    if (code === "302") temporary.push(line);
  }
  return { sources, temporary };
}

function extractSitemapPaths(xml, domain) {
  const prefix = domain.replace(/\/$/, "");
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)]
    .map((m) => m[1].trim())
    .filter((u) => u.startsWith(prefix))
    .map((u) => u.slice(prefix.length) || "/");
}

const failures = [];
const summary = [];
const builtSites = new Map();

for (const site of SITES) {
  const distDir = path.join(ROOT, site.dir);
  if (!fs.existsSync(distDir)) {
    failures.push(`[${site.name}] missing build directory: ${site.dir}`);
    continue;
  }

  const files = walkFiles(distDir);
  const htmlFiles = files.filter((f) => f.endsWith(".html"));
  const htmlByRoute = new Map();
  const fileSet = new Set();

  for (const f of files) {
    const rel = "/" + path.relative(distDir, f).replace(/\\/g, "/");
    fileSet.add(rel);
  }

  for (const f of htmlFiles) {
    let rel = "/" + path.relative(distDir, f).replace(/\\/g, "/");
    if (rel === "/index.html") rel = "/";
    else if (rel.endsWith("/index.html")) rel = rel.slice(0, -"index.html".length);
    htmlByRoute.set(rel, fs.readFileSync(f, "utf8"));
  }

  builtSites.set(site.domain.replace(/\/$/, ""), { site, distDir, files, htmlFiles, htmlByRoute, fileSet });
}

for (const { site, distDir, files, htmlFiles, htmlByRoute, fileSet } of builtSites.values()) {

  // Asset isolation checks (T-14): vendor Mermaid/KaTeX only when rendered HTML actually uses them
  const allHtml = [...htmlByRoute.values()].join("\n");
  const hasMermaidBundle = files.some((f) => f.includes(`${path.sep}_astro${path.sep}mermaid-`));
  const usesMermaid = /data-language="mermaid"|class="[^"]*\bmermaid\b/i.test(allHtml);
  if (hasMermaidBundle && !usesMermaid) {
    failures.push(`[${site.name}] unused Mermaid bundle shipped in ${site.dir}`);
  }
  const hasKatexBundle = files.some((f) => f.includes(`${path.sep}_astro${path.sep}katex-`));
  const usesKatex = /class="[^"]*\bkatex\b|\/katex\.min\.css"/i.test(allHtml);
  if (hasKatexBundle && !usesKatex) {
    failures.push(`[${site.name}] unused KaTeX bundle shipped in ${site.dir}`);
  }
  if (!site.allowDocsAssets && files.some((f) => f.includes(`${path.sep}docs-assets${path.sep}`))) {
    failures.push(`[${site.name}] unexpected docs-assets directory in ${site.dir}`);
  }

  // _headers checks (T-15)
  const headersPath = path.join(distDir, "_headers");
  if (fs.existsSync(headersPath)) {
    const headers = fs.readFileSync(headersPath, "utf8");
    const llmsBlock = headers.match(/^\/llms\.txt\r?\n([\s\S]*?)(?:\r?\n\r?\n|$)/m)?.[1] ?? "";
    if (/X-Robots-Tag:\s*noindex/i.test(llmsBlock)) {
      failures.push(`[${site.name}] /llms.txt must not send X-Robots-Tag: noindex`);
    }
  }

  // _redirects vs sitemap.xml checks (T-02)
  const redirectsPath = path.join(distDir, "_redirects");
  const sitemapPath = path.join(distDir, "sitemap.xml");
  if (fs.existsSync(redirectsPath) && fs.existsSync(sitemapPath)) {
    const { sources, temporary } = parseRedirectSources(fs.readFileSync(redirectsPath, "utf8"));
    for (const line of temporary) {
      failures.push(`[${site.name}] temporary 302 redirect in _redirects: ${line}`);
    }
    const sitemapPaths = extractSitemapPaths(fs.readFileSync(sitemapPath, "utf8"), site.domain);
    for (const p of sitemapPaths) {
      if (sources.has(p) || sources.has(p.replace(/\/$/, ""))) {
        failures.push(`[${site.name}] sitemap.xml URL is also redirected in _redirects: ${p}`);
      }
      if (!htmlByRoute.has(p)) {
        failures.push(`[${site.name}] sitemap.xml URL does not match a built HTML route: ${p}`);
      }
    }
  }

  // site.webmanifest checks (T-25)
  const manifestPath = path.join(distDir, "site.webmanifest");
  if (fs.existsSync(manifestPath)) {
    const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
    if (manifest.theme_color !== "#faf8f4") {
      failures.push(`[${site.name}] site.webmanifest theme_color is ${manifest.theme_color}, expected #faf8f4`);
    }
    const sizes = new Set((manifest.icons ?? []).map((i) => i.sizes));
    if (!sizes.has("192x192") || !sizes.has("512x512")) {
      failures.push(`[${site.name}] site.webmanifest missing 192x192 or 512x512 icons`);
    }
  }

  // A page written in one language only is the canonical target of its twin, and announces no pair.
  const canonicalOf = (html) => html.match(/<link rel="canonical" href="([^"]+)"/)?.[1] ?? null;
  const pointedAt = new Set();
  for (const [other, html] of htmlByRoute) {
    const target = canonicalOf(html);
    if (target && target !== `${site.domain}${other}`) pointedAt.add(target);
  }

  // Per-page HTML checks
  for (const [route, html] of htmlByRoute) {
    const is404 = route === "/404.html";

    for (const tag of html.match(/<img\s[^>]*>/gi) ?? []) {
      // A bare `alt` is an empty one, which the HTML spec reads as a decorative picture.
      const missing = [
        /\salt(?:=|(?=[\s/>]))/i.test(tag) ? null : "alt",
        /\swidth="\d/i.test(tag) ? null : "width",
        /\sheight="\d/i.test(tag) ? null : "height",
      ].filter(Boolean);
      if (missing.length) failures.push(`[${site.name}] ${route}: <img> without ${missing.join(", ")}: ${tag.slice(0, 120)}`);
    }

    const noindex = /<meta name="robots" content="[^"]*noindex/i.test(html);
    if (!is404) {
      const description = html.match(/<meta name="description" content="([^"]*)"/i)?.[1]?.trim() ?? "";
      if (!description) failures.push(`[${site.name}] ${route}: missing meta description`);
    }
    if (!is404 && !noindex) {
      const canonical = canonicalOf(html);
      const self = `${site.domain}${route}`;
      if (!canonical) {
        failures.push(`[${site.name}] ${route}: missing canonical`);
      } else if (canonical === self && !pointedAt.has(self)) {
        const spanish = route === "/es/" || route.startsWith("/es/");
        const other = spanish ? "en" : "es";
        for (const lang of [spanish ? "es" : "en", other]) {
          if (!new RegExp(`<link rel="alternate" hreflang="${lang}" href="https://`).test(html)) {
            failures.push(`[${site.name}] ${route}: missing hreflang="${lang}"`);
          }
        }
      }
    }

    // Text that effects reveal must already be in the built page, never written by a script.
    if (/<html[^>]*\sclass="[^"]*\bfx\b/i.test(html)) {
      failures.push(`[${site.name}] ${route}: <html> ships with the fx class, which hides text until a script runs`);
    }
    const glow = html.match(/<p[^>]*data-glow[^>]*>([\s\S]*?)<\/p>/i)?.[1];
    if (glow !== undefined && glow.replace(/<[^>]+>/g, "").trim().split(/\s+/).length < 10) {
      failures.push(`[${site.name}] ${route}: the paragraph that lights up has no text in the HTML`);
    }
    for (const odo of html.match(/<span class="pf-odo">[\s\S]*?<\/dd>/gi) ?? []) {
      const said = odo.match(/<span class="sr-only">([^<]*)<\/span>/)?.[1]?.replace(/\D/g, "") ?? "";
      const rolled = [...odo.matchAll(/--n:(\d+)/g)].map((m) => Number(m[1]) - 10).join("");
      if (!said || said !== rolled) failures.push(`[${site.name}] ${route}: odometer reads ${rolled} but says ${said || "nothing"}`);
    }
    const typed = html.match(/data-type="([^"]*)"[^>]*>([^<]*)</);
    if (typed) {
      const decoded = typed[1].replace(/&(?:quot|#34);/g, '"').replace(/&(?:#39|#x27|apos);/g, "'").replace(/&amp;/g, "&");
      let roles = null;
      try {
        roles = JSON.parse(decoded);
        if (!Array.isArray(roles) || typeof roles[0] !== "string") throw new Error("not a list");
      } catch {
        roles = null;
        failures.push(`[${site.name}] ${route}: data-type is not a JSON list of roles: ${typed[1].slice(0, 80)}`);
      }
      if (roles && typed[2].trim() !== roles[0]) failures.push(`[${site.name}] ${route}: typed role starts as "${typed[2]}", not "${roles[0]}"`);
    }

    if (html.includes("location.replace(")) {
      failures.push(`[${site.name}] ${route}: contains forced location.replace()`);
    }

    const h1Count = (html.match(/<h1[\s>]/gi) ?? []).length;
    if (h1Count !== 1) {
      failures.push(`[${site.name}] ${route}: expected 1 <h1>, found ${h1Count}`);
    }

    const main = html.match(/<main[\s\S]*?<\/main>/i)?.[0] ?? html;
    const levels = [...main.matchAll(/<h([1-6])[\s>]/gi)].map((m) => Number(m[1]));
    for (let i = 1; i < levels.length; i++) {
      if (levels[i] - levels[i - 1] > 1) {
        failures.push(`[${site.name}] ${route}: heading level jump h${levels[i - 1]} -> h${levels[i]}`);
        break;
      }
    }

    const title = html.match(/<title>([^<]*)<\/title>/i)?.[1]?.trim() ?? "";
    if (!is404 && title.length < 25) {
      failures.push(`[${site.name}] ${route}: title too short (${title.length} chars): "${title}"`);
    }

    if (html.includes('content="es_LA"')) {
      failures.push(`[${site.name}] ${route}: invalid og:locale es_LA`);
    }
    if (is404 && html.includes('property="og:url"')) {
      failures.push(`[${site.name}] ${route}: 404 page must not emit og:url`);
    }
    if (!html.includes('name="twitter:creator"')) {
      failures.push(`[${site.name}] ${route}: missing twitter:creator meta tag`);
    }

    if ((route === "/compare/" || route === "/es/comparar/") && html.includes("xl:hidden")) {
      failures.push(`[${site.name}] ${route}: duplicate mobile xl:hidden compare markup`);
    }

    if ((route.startsWith("/guides/") || route.startsWith("/es/guias/")) && route !== "/guides/" && route !== "/es/guias/") {
      const ogImg = html.match(/<meta property="og:image" content="([^"]+)"/)?.[1] ?? "";
      if (ogImg.endsWith("/social.png") || ogImg.endsWith("/social-es.png")) {
        failures.push(`[${site.name}] ${route}: guide falls back to generic ${ogImg}`);
      }
    }

    if (route.startsWith("/news/") || route.startsWith("/es/noticias/")) {
      const isStory = route !== "/news/" && route !== "/es/noticias/";
      if (isStory) {
        const ogImg = html.match(/<meta property="og:image" content="([^"]+)"/)?.[1] ?? "";
        if (/\/(?:(?:[a-z]+-)?social(?:-es)?|og\/[a-z]+-(?:en|es))\.png$/i.test(ogImg)) {
          failures.push(`[${site.name}] ${route}: news article falls back to generic ${ogImg}`);
        }
      }
      if (/(?:alt|aria-label)="[^"]*&#x27;[^"]*"|property="(?:og|twitter):image:alt" content="[^"]*&#x27;[^"]*"|name="twitter:image:alt" content="[^"]*&#x27;[^"]*"/i.test(html)) {
        failures.push(`[${site.name}] ${route}: image/video alt metadata contains escaped apostrophe &#x27;`);
      }
    }

    for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi)) {
      try {
        const obj = JSON.parse(m[1]);
        if (obj["@type"] === "SoftwareApplication" && route === "/es/" && !String(obj.url).endsWith("/es/")) {
          failures.push(`[${site.name}] ${route}: SoftwareApplication.url=${obj.url} should end with /es/`);
        }
        if (obj.about?.["@id"] && !obj.about?.["@type"]) {
          failures.push(`[${site.name}] ${route}: unresolved about @id without @type`);
        }
        if (obj["@type"] === "BlogPosting" && (!obj.dateModified || !obj.isPartOf || !obj.wordCount || !obj.timeRequired)) {
          failures.push(`[${site.name}] ${route}: BlogPosting missing dateModified, isPartOf, wordCount, or timeRequired`);
        }
      } catch (e) {
        failures.push(`[${site.name}] ${route}: invalid JSON-LD (${e.message})`);
      }
    }

    const badHttp = html.match(/http:\/\/(?:www\.)?(?:tisty|tabear|copanda)\.app|http:\/\/rgment\.dev/gi);
    if (badHttp) {
      failures.push(`[${site.name}] ${route}: insecure own-domain link ${badHttp[0]}`);
    }

    for (const m of html.matchAll(/href="([^"]+)"/g)) {
      const raw = m[1];
      if (raw.startsWith("//") || raw.startsWith("/_astro/") || raw.startsWith("/pagefind/") || raw.startsWith("#")) continue;
      let target = null;
      let pathAndTail = null;
      if (raw.startsWith("/")) {
        target = { htmlByRoute, fileSet };
        pathAndTail = raw;
      } else {
        for (const [domain, entry] of builtSites) {
          if (raw === domain || raw.startsWith(`${domain}/`)) {
            target = entry;
            pathAndTail = raw.slice(domain.length) || "/";
            break;
          }
        }
      }
      if (!target || !pathAndTail) continue;
      const [pOnly, hash] = pathAndTail.split("#");
      const cleanPath = pOnly.split("?")[0] || "/";
      if (!target.htmlByRoute.has(cleanPath) && !target.fileSet.has(cleanPath)) {
        failures.push(`[${site.name}] ${route}: broken internal link ${raw}`);
      } else if (hash && target.htmlByRoute.has(cleanPath) && route !== "/changelog/" && route !== "/es/novedades/") {
        const targetHtml = target.htmlByRoute.get(cleanPath);
        const decoded = decodeURIComponent(hash);
        if (!targetHtml.includes(`id="${decoded}"`) && !targetHtml.includes(`id="${hash}"`)) {
          failures.push(`[${site.name}] ${route}: broken internal anchor ${raw}`);
        }
      }
    }
  }

  summary.push(`${site.name}: ${htmlFiles.length} pages OK`);
}

if (failures.length > 0) {
  console.error(`SEO verification FAILED (${failures.length} issues):`);
  for (const f of failures) console.error(`  - ${f}`);
  process.exit(1);
}

console.log(`SEO verification PASSED (${summary.join(" | ")})`);
