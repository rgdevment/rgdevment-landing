import fs from "node:fs";
import sharp from "sharp";
import path from "node:path";
import { isCalendarDate } from "./dates.mjs";
import { estimateTokens, extractUrlsFromLlms, findLlmsMarkupIssues } from "./llms-helpers.mjs";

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

function decodeEntities(text) {
  return text
    .replace(/&quot;|&#34;/g, '"')
    .replace(/&#39;|&#x27;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

function extractSitemapPaths(xml, domain) {
  const prefix = domain.replace(/\/$/, "");
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)]
    .map((m) => m[1].trim())
    .filter((u) => u.startsWith(prefix))
    .map((u) => u.slice(prefix.length) || "/");
}

function hasNestedContext(value) {
  if (!value || typeof value !== "object") return false;
  if (Array.isArray(value)) return value.some(hasNestedContext);
  if ("@context" in value) return true;
  return Object.values(value).some(hasNestedContext);
}

function parseJsonLd(html) {
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi)];
  const nodes = [];
  const errors = [];
  if (blocks.length !== 1) {
    errors.push(`expected 1 JSON-LD script block, found ${blocks.length}`);
  }
  for (const m of blocks) {
    try {
      const obj = JSON.parse(m[1]);
      if (Array.isArray(obj["@graph"])) {
        if (obj["@context"] !== "https://schema.org") {
          errors.push(`JSON-LD @graph root missing @context "https://schema.org"`);
        }
        for (const node of obj["@graph"]) {
          if (node && typeof node === "object") {
            if (hasNestedContext(node)) errors.push(`nested JSON-LD @graph node (${node["@type"] ?? "unknown"}) still carries @context`);
            nodes.push(node);
          }
        }
      } else {
        errors.push("JSON-LD block must use a single @graph array");
        nodes.push(obj);
      }
    } catch (e) {
      errors.push(`invalid JSON-LD (${e.message})`);
    }
  }
  return { nodes, errors };
}

const failures = [];
const summary = [];
const socialImages = [];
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

  const redirectsFile = path.join(distDir, "_redirects");
  const redirectSources = fs.existsSync(redirectsFile) ? parseRedirectSources(fs.readFileSync(redirectsFile, "utf8")).sources : new Set();
  builtSites.set(site.domain.replace(/\/$/, ""), { site, distDir, files, htmlFiles, htmlByRoute, fileSet, redirectSources });
}

for (const { site, distDir, files, htmlFiles, htmlByRoute } of builtSites.values()) {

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
    const headerBlocks = new Map();
    let currentRoute = null;
    for (const line of fs.readFileSync(headersPath, "utf8").split(/\r?\n/)) {
      if (!line.trim() || line.trim().startsWith("#")) continue;
      if (!/^\s/.test(line)) {
        currentRoute = line.trim();
        if (!headerBlocks.has(currentRoute)) headerBlocks.set(currentRoute, []);
        continue;
      }
      if (currentRoute) headerBlocks.get(currentRoute).push(line.trim());
    }
    const blockOf = (route) => (headerBlocks.get(route) ?? []).join("\n");
    if (/^X-Robots-Tag:\s*noindex/im.test(blockOf("/llms.txt"))) {
      failures.push(`[${site.name}] /llms.txt must not send X-Robots-Tag: noindex`);
    }
    if (/^X-Robots-Tag:\s*noindex/im.test(blockOf("/es/llms.txt"))) {
      failures.push(`[${site.name}] /es/llms.txt must not send X-Robots-Tag: noindex`);
    }
    if (!/^Content-Type:\s*text\/plain;\s*charset=utf-8$/im.test(blockOf("/es/llms.txt"))) {
      failures.push(`[${site.name}] _headers /es/llms.txt must send Content-Type: text/plain; charset=utf-8`);
    }
    for (const htmlRoute of ["/", "/*/"]) {
      if (!/^Link:\s*<\/llms\.txt>;\s*rel="alternate";\s*type="text\/plain"$/im.test(blockOf(htmlRoute))) {
        failures.push(`[${site.name}] _headers ${htmlRoute} must send Link: </llms.txt>; rel="alternate"; type="text/plain"`);
      }
    }
    if (!/^Strict-Transport-Security:[^\r\n]*includeSubDomains/im.test(blockOf("/*"))) {
      failures.push(`[${site.name}] _headers /* Strict-Transport-Security must include includeSubDomains`);
    }
    for (const errRoute of ["/404", "/404.html"]) {
      if (!/^X-Robots-Tag:\s*noindex$/im.test(blockOf(errRoute))) {
        failures.push(`[${site.name}] _headers ${errRoute} must send X-Robots-Tag: noindex`);
      }
    }
    for (const feedRoute of ["/changelog.xml", "/news.xml", "/es/noticias.xml"]) {
      if (!/^Content-Type:\s*application\/rss\+xml;\s*charset=utf-8$/im.test(blockOf(feedRoute))) {
        failures.push(`[${site.name}] _headers ${feedRoute} must send Content-Type: application/rss+xml; charset=utf-8`);
      }
    }
    if (!/^Content-Type:\s*text\/plain;\s*charset=utf-8$/im.test(blockOf("/.well-known/security.txt"))) {
      failures.push(`[${site.name}] _headers /.well-known/security.txt must send Content-Type: text/plain; charset=utf-8`);
    }
  }

  // _redirects vs sitemap.xml checks (T-02)
  const redirectsPath = path.join(distDir, "_redirects");
  const sitemapPath = path.join(distDir, "sitemap.xml");
  if (!fs.existsSync(sitemapPath)) {
    failures.push(`[${site.name}] missing sitemap.xml`);
  } else {
    const sitemapXml = fs.readFileSync(sitemapPath, "utf8");
    const hasImageTag = /<image:image>/.test(sitemapXml);
    const hasVideoTag = /<video:video>/.test(sitemapXml);
    if (!hasImageTag || !sitemapXml.includes('xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"')) {
      failures.push(`[${site.name}] sitemap.xml missing xmlns:image namespace or <image:image> entries`);
    }
    if (hasVideoTag && !sitemapXml.includes('xmlns:video="http://www.google.com/schemas/sitemap-video/1.1"')) {
      failures.push(`[${site.name}] sitemap.xml has <video:video> without xmlns:video namespace`);
    }
    if (site.name === "tisty" && !hasVideoTag) {
      failures.push(`[${site.name}] sitemap.xml missing <video:video> entry for news video`);
    }
    const domainPrefix = site.domain.replace(/\/$/, "");
    for (const [, block] of sitemapXml.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
      const loc = block.match(/<loc>([^<]+)<\/loc>/)?.[1]?.trim() ?? "(unknown)";
      const lastmod = block.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1]?.trim() ?? "";
      if (!isCalendarDate(lastmod)) {
        failures.push(`[${site.name}] sitemap.xml URL missing valid YYYY-MM-DD <lastmod>: ${loc}`);
      }
      for (const [, mediaUrl] of block.matchAll(/<(?:image:loc|video:thumbnail_loc|video:content_loc)>([^<]+)<\/(?:image:loc|video:thumbnail_loc|video:content_loc)>/g)) {
        const cleanUrl = decodeEntities(mediaUrl.trim());
        if (!cleanUrl.startsWith(`${domainPrefix}/`)) {
          failures.push(`[${site.name}] sitemap.xml media URL outside site domain: ${cleanUrl}`);
          continue;
        }
        const mediaPath = decodeURIComponent(new URL(cleanUrl).pathname);
        if (!builtSites.get(domainPrefix).fileSet.has(mediaPath)) {
          failures.push(`[${site.name}] sitemap.xml media URL missing from build: ${mediaPath}`);
        }
      }
      for (const [, dur] of block.matchAll(/<video:duration>([^<]+)<\/video:duration>/g)) {
        if (!/^\d+$/.test(dur.trim()) || Number(dur.trim()) <= 0) {
          failures.push(`[${site.name}] sitemap.xml invalid <video:duration>: ${dur}`);
        }
      }
    }
    if (fs.existsSync(redirectsPath)) {
      const { sources, temporary } = parseRedirectSources(fs.readFileSync(redirectsPath, "utf8"));
      for (const line of temporary) {
        failures.push(`[${site.name}] temporary 302 redirect in _redirects: ${line}`);
      }
      const sitemapPaths = extractSitemapPaths(sitemapXml, site.domain);
      for (const p of sitemapPaths) {
        if (sources.has(p) || sources.has(p.replace(/\/$/, ""))) {
          failures.push(`[${site.name}] sitemap.xml URL is also redirected in _redirects: ${p}`);
        }
        if (!htmlByRoute.has(p)) {
          failures.push(`[${site.name}] sitemap.xml URL does not match a built HTML route: ${p}`);
        }
      }
    }
  }

  const securityTxt = path.join(distDir, ".well-known", "security.txt");
  if (!fs.existsSync(securityTxt)) {
    failures.push(`[${site.name}] missing .well-known/security.txt`);
  } else {
    const sec = fs.readFileSync(securityTxt, "utf8");
    if (!/^Contact:\s+\S+/m.test(sec) || !/^Expires:\s+\d{4}-\d{2}-\d{2}T/m.test(sec)) {
      failures.push(`[${site.name}] .well-known/security.txt missing required RFC 9116 Contact or Expires`);
    }
  }

  const robotsPath = path.join(distDir, "robots.txt");
  if (!fs.existsSync(robotsPath)) {
    failures.push(`[${site.name}] missing robots.txt`);
  } else {
    const robotsGroups = new Map();
    let currentAgent = null;
    for (const rawLine of fs.readFileSync(robotsPath, "utf8").split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line || line.startsWith("#")) continue;
      const agent = line.match(/^User-agent:\s*(\S+)$/i)?.[1];
      if (agent) {
        currentAgent = agent;
        if (!robotsGroups.has(agent)) robotsGroups.set(agent, []);
        continue;
      }
      if (/^Sitemap:/i.test(line)) {
        currentAgent = null;
        continue;
      }
      if (currentAgent) robotsGroups.get(currentAgent).push(line);
    }
    for (const bot of ["*", "OAI-SearchBot", "ChatGPT-User", "Claude-SearchBot", "PerplexityBot", "Applebot"]) {
      const rules = robotsGroups.get(bot);
      if (!rules) {
        failures.push(`[${site.name}] robots.txt missing explicit User-agent: ${bot}`);
        continue;
      }
      if (!rules.some((r) => /^Allow:\s*\/$/i.test(r))) {
        failures.push(`[${site.name}] robots.txt group ${bot} must include Allow: /`);
      }
      const disallowsPagefind = rules.some((r) => /^Disallow:\s*\/pagefind\/$/i.test(r));
      if (site.allowDocsAssets && !disallowsPagefind) {
        failures.push(`[${site.name}] robots.txt group ${bot} must include Disallow: /pagefind/`);
      } else if (!site.allowDocsAssets && disallowsPagefind) {
        failures.push(`[${site.name}] robots.txt group ${bot} must not include Disallow: /pagefind/ on ${site.name}`);
      }
    }
  }

  // apple-touch-icon.png check (180x180 PNG)
  const touchIconPath = path.join(distDir, "apple-touch-icon.png");
  if (!fs.existsSync(touchIconPath)) {
    failures.push(`[${site.name}] missing /apple-touch-icon.png`);
  } else {
    const touchMeta = await sharp(touchIconPath).metadata();
    if (touchMeta.width !== 180 || touchMeta.height !== 180) {
      failures.push(`[${site.name}] /apple-touch-icon.png is ${touchMeta.width}×${touchMeta.height}, expected 180×180`);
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
  const titlesSeen = new Map();
  const descriptionsSeen = new Map();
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
      if (/\bdata-src(?:set)?=/i.test(tag)) {
        failures.push(`[${site.name}] ${route}: <img> uses JS-only data-src/data-srcset: ${tag.slice(0, 120)}`);
      }
      if (/rgdevment(?:-white)?\.svg/i.test(tag) && /\balt="[^"]+"/i.test(tag)) {
        failures.push(`[${site.name}] ${route}: Logo <img> must use empty alt="" to avoid duplicate alt text`);
      }
    }
    if (/<source\b[^>]*\bdata-srcset=/i.test(html)) {
      failures.push(`[${site.name}] ${route}: <source> uses JS-only data-srcset`);
    }
    if (!html.includes('rel="apple-touch-icon" href="/apple-touch-icon.png"')) {
      failures.push(`[${site.name}] ${route}: missing <link rel="apple-touch-icon" href="/apple-touch-icon.png">`);
    }
    if (!/<link rel="alternate" type="text\/plain"[^>]*href="\/llms\.txt"/i.test(html) || !/<link rel="alternate" type="text\/plain"[^>]*href="\/es\/llms\.txt"/i.test(html)) {
      failures.push(`[${site.name}] ${route}: missing <link rel="alternate" type="text/plain"> discovery for /llms.txt and /es/llms.txt`);
    }

    const robots = html.match(/<meta name="robots" content="([^"]*)"/i)?.[1]?.trim() ?? "";
    const noindex = /\bnoindex\b/i.test(robots);
    const canonical = canonicalOf(html);
    const self = `${site.domain}${route}`;
    const isMirror = Boolean(!is404 && canonical && canonical !== self);
    if (is404) {
      if (robots !== "noindex") failures.push(`[${site.name}] ${route}: 404 page must send robots=noindex, got "${robots}"`);
      if (canonical) failures.push(`[${site.name}] ${route}: 404 page must not emit canonical (${canonical})`);
    } else if (isMirror) {
      if (robots !== "noindex, follow") {
        failures.push(`[${site.name}] ${route}: mirror page must send robots="noindex, follow", got "${robots}"`);
      }
    } else if (robots === "noindex, follow" && !canonical) {
      failures.push(`[${site.name}] ${route}: noindex, follow page is missing canonical`);
    } else if (!noindex && robots !== "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1") {
      failures.push(`[${site.name}] ${route}: indexable page missing full robots directives, got "${robots}"`);
    }
    if (!is404) {
      const description = html.match(/<meta name="description" content="([^"]*)"/i)?.[1]?.trim() ?? "";
      const decodedDesc = decodeEntities(description);
      if (!decodedDesc) failures.push(`[${site.name}] ${route}: missing meta description`);
      else if (decodedDesc.length > 160) {
        failures.push(`[${site.name}] ${route}: meta description too long (${decodedDesc.length} chars)`);
      } else if ((route.startsWith("/docs/") || route.startsWith("/es/ayuda/")) && decodedDesc.length < 85) {
        failures.push(`[${site.name}] ${route}: docs meta description too short (${decodedDesc.length} chars): "${decodedDesc}"`);
      }
    }
    if (!is404 && !noindex) {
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

    const { nodes: ldNodes, errors: ldParseErrors } = parseJsonLd(html);
    for (const err of ldParseErrors) failures.push(`[${site.name}] ${route}: ${err}`);

    if (!is404) {
      const meta = (kind, name) => html.match(new RegExp(`<meta ${kind}="${name}" content="([^"]*)"`, "i"))?.[1];
      for (const name of ["og:title", "og:description", "og:image", "og:image:alt", "og:locale"]) {
        if (!meta("property", name)?.trim()) failures.push(`[${site.name}] ${route}: missing ${name}`);
      }
      if (meta("name", "twitter:card") !== "summary_large_image") failures.push(`[${site.name}] ${route}: twitter:card is not summary_large_image`);
      if ((!noindex || isMirror) && meta("property", "og:url") !== canonical) {
        failures.push(`[${site.name}] ${route}: og:url ${meta("property", "og:url")} differs from canonical ${canonical}`);
      }
      const htmlLang = html.match(/<html[^>]*\slang="([^"]+)"/i)?.[1] ?? "";
      const ogLocale = meta("property", "og:locale") ?? "";
      const expectedLocale = htmlLang === "es" ? "es_ES" : htmlLang === "en" ? "en_US" : null;
      if (!expectedLocale || ogLocale !== expectedLocale) {
        failures.push(`[${site.name}] ${route}: html[lang]="${htmlLang}" conflicts with og:locale="${ogLocale}" (expected ${expectedLocale ?? "en_US/es_ES"})`);
      }
      const image = meta("property", "og:image");
      if (image) socialImages.push({ site: site.name, route, url: image, width: Number(meta("property", "og:image:width")), height: Number(meta("property", "og:image:height")) });

      const title = html.match(/<title>([^<]*)<\/title>/i)?.[1]?.trim();
      const description = html.match(/<meta name="description" content="([^"]*)"/i)?.[1]?.trim();
      if (!noindex && title && description) {
        for (const [seen, value, label] of [[titlesSeen, title, "title"], [descriptionsSeen, description, "description"]]) {
          if (seen.has(value)) failures.push(`[${site.name}] ${route}: same ${label} as ${seen.get(value)}`);
          else seen.set(value, route);
        }
      }

      const website = ldNodes.find((one) => one["@type"] === "WebSite");
      if (!website?.url || !website?.name || !website?.description) {
        failures.push(`[${site.name}] ${route}: WebSite in JSON-LD missing url, name, or description`);
      } else if ((site.name === "tabear" || site.name === "copanda") && !website.alternateName) {
        failures.push(`[${site.name}] ${route}: WebSite in JSON-LD missing alternateName`);
      }

      const person = ldNodes.find((one) => one["@type"] === "Person");
      if (!person?.name) {
        failures.push(`[${site.name}] ${route}: no Person in JSON-LD`);
      } else if (!Array.isArray(person.sameAs) || !person.sameAs.length || !person.sameAs.every((one) => /^https:\/\/[^/]+\.[a-z]{2,}\//i.test(one))) {
        failures.push(`[${site.name}] ${route}: Person.sameAs must list real https profile URLs`);
      }

      if (route === "/docs/faq/" || route === "/es/ayuda/preguntas-frecuentes/") {
        const faqNode = ldNodes.find((one) => one["@type"] === "FAQPage");
        if (!faqNode || !Array.isArray(faqNode.mainEntity) || faqNode.mainEntity.length === 0) {
          failures.push(`[${site.name}] ${route}: FAQ doc page missing non-empty FAQPage JSON-LD`);
        }
      }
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

    if (html.includes('content="es_LA"') || html.includes('content="es_CL"')) {
      failures.push(`[${site.name}] ${route}: invalid or regional og:locale (es_LA/es_CL); use es_ES`);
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

    const needsDedicatedOg =
      route === "/pricing/" ||
      route === "/es/precios/" ||
      route === "/guides/" ||
      route === "/es/guias/" ||
      route.startsWith("/guides/") ||
      route.startsWith("/es/guias/") ||
      route.startsWith("/docs/") ||
      route.startsWith("/es/ayuda/") ||
      route.startsWith("/compare/") ||
      route.startsWith("/es/comparar/");
    if (needsDedicatedOg) {
      const ogImg = html.match(/<meta property="og:image" content="([^"]+)"/)?.[1] ?? "";
      if (/\/(?:(?:[a-z]+-)?social(?:-es)?|og\/(?:tisty|tabear|copanda)-(?:en|es))\.png$/i.test(ogImg)) {
        failures.push(`[${site.name}] ${route}: page falls back to generic ${ogImg}`);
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

    for (const obj of ldNodes) {
      if (obj["@type"] === "SoftwareApplication") {
        if (route === "/es/" && !String(obj.url).endsWith("/es/")) {
          failures.push(`[${site.name}] ${route}: SoftwareApplication.url=${obj.url} should end with /es/`);
        }
        if (!Array.isArray(obj.featureList) || !obj.featureList.length) {
          failures.push(`[${site.name}] ${route}: SoftwareApplication missing featureList`);
        }
        if (!obj.keywords || !obj.softwareRequirements || !obj.releaseNotes) {
          failures.push(`[${site.name}] ${route}: SoftwareApplication missing keywords, softwareRequirements, or releaseNotes`);
        } else if (String(obj.releaseNotes).endsWith("/es/novedades/")) {
          failures.push(`[${site.name}] ${route}: SoftwareApplication.releaseNotes should point to canonical /changelog/, not noindex mirror`);
        }
        const shots = Array.isArray(obj.screenshot) ? obj.screenshot : obj.screenshot ? [obj.screenshot] : [];
        if (!shots.length || !shots.every((s) => s && typeof s === "object" && s["@type"] === "ImageObject" && s.contentUrl && s.width > 0 && s.height > 0)) {
          failures.push(`[${site.name}] ${route}: SoftwareApplication.screenshot must be ImageObject(s) with contentUrl, width, and height`);
        }
      }
      if (obj.about?.["@id"] && !obj.about?.["@type"]) {
        failures.push(`[${site.name}] ${route}: unresolved about @id without @type`);
      }
      if (obj["@type"] === "BlogPosting") {
        if (!obj.dateModified || !obj.isPartOf || !obj.wordCount || !obj.timeRequired) {
          failures.push(`[${site.name}] ${route}: BlogPosting missing dateModified, isPartOf, wordCount, or timeRequired`);
        }
        if (obj.video) {
          if (obj.video["@type"] !== "VideoObject" || obj.video.encodingFormat !== "video/mp4" || !/^PT(?=\d)(?:\d+H)?(?:\d+M)?(?:\d+S)?$/.test(String(obj.video.duration ?? ""))) {
            failures.push(`[${site.name}] ${route}: BlogPosting.video missing valid encodingFormat or ISO-8601 duration`);
          }
        }
      }
      if (obj["@type"] === "FAQPage") {
        if (!obj.inLanguage || !obj.isPartOf || !Array.isArray(obj.mainEntity) || !obj.mainEntity.length) {
          failures.push(`[${site.name}] ${route}: FAQPage missing inLanguage, isPartOf, or mainEntity`);
        }
      }
      if (obj["@type"] === "TechArticle" && (route.startsWith("/docs/") || route.startsWith("/es/ayuda/"))) {
        if (!obj.wordCount || !obj.articleSection || !obj.datePublished || !obj.dateModified) {
          failures.push(`[${site.name}] ${route}: Doc TechArticle missing wordCount, articleSection, datePublished, or dateModified`);
        }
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
        target = builtSites.get(site.domain.replace(/\/$/, ""));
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
      if (target.redirectSources?.has(cleanPath) || target.redirectSources?.has(cleanPath.replace(/\/$/, ""))) {
        failures.push(`[${site.name}] ${route}: internal link ${raw} goes through a redirect`);
      } else if (!target.htmlByRoute.has(cleanPath) && !target.fileSet.has(cleanPath)) {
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

  const sitemapFile = path.join(distDir, "sitemap.xml");
  const sitemapRoutes = fs.existsSync(sitemapFile) ? extractSitemapPaths(fs.readFileSync(sitemapFile, "utf8"), site.domain) : [];
  if (!sitemapRoutes.includes("/") || !sitemapRoutes.includes("/es/")) failures.push(`[${site.name}] sitemap.xml must list / and /es/`);
  const baseDir = process.env.SITEMAP_BASE;
  if (baseDir) {
    const baseFile = path.join(baseDir, `${site.dir}-sitemap.xml`);
    if (!fs.existsSync(baseFile)) failures.push(`[${site.name}] no base sitemap at ${baseFile}`);
    else {
      const base = new Set(extractSitemapPaths(fs.readFileSync(baseFile, "utf8"), site.domain));
      const now = new Set(sitemapRoutes);
      for (const gone of [...base].filter((one) => !now.has(one))) failures.push(`[${site.name}] sitemap lost ${gone}, which the base branch lists`);
      for (const added of [...now].filter((one) => !base.has(one))) failures.push(`[${site.name}] sitemap gained ${added}, which the base branch does not list`);
    }
  }

  const llmsFiles = ["llms.txt", "es/llms.txt", "llms-full.txt"];
  for (const relFile of llmsFiles) {
    const fullPath = path.join(distDir, relFile);
    if (!fs.existsSync(fullPath)) {
      failures.push(`[${site.name}] missing ${relFile}`);
      continue;
    }
    const content = fs.readFileSync(fullPath, "utf8");
    if (!content.includes(site.domain)) {
      failures.push(`[${site.name}] ${relFile} does not name ${site.domain}`);
    }
    const badLlmsHttp = content.match(/http:\/\/(?:www\.)?(?:tisty|tabear|copanda)\.app|http:\/\/rgment\.dev/gi);
    if (badLlmsHttp) {
      failures.push(`[${site.name}] ${relFile} contains insecure own-domain link ${badLlmsHttp[0]}`);
    }
    for (const issue of findLlmsMarkupIssues(content)) {
      failures.push(`[${site.name}] ${relFile}: ${issue}`);
    }
    for (const rawUrl of extractUrlsFromLlms(content)) {
      let target = null;
      let pathAndTail = null;
      if (rawUrl.startsWith("/")) {
        target = builtSites.get(site.domain.replace(/\/$/, ""));
        pathAndTail = rawUrl;
      } else {
        for (const [domain, entry] of builtSites) {
          if (rawUrl === domain || rawUrl.startsWith(`${domain}/`)) {
            target = entry;
            pathAndTail = rawUrl.slice(domain.length) || "/";
            break;
          }
        }
      }
      if (!target || !pathAndTail) continue;
      const cleanPath = pathAndTail.split("#")[0].split("?")[0] || "/";
      if (target.redirectSources?.has(cleanPath) || target.redirectSources?.has(cleanPath.replace(/\/$/, ""))) {
        failures.push(`[${site.name}] ${relFile}: URL ${rawUrl} goes through a redirect`);
      } else if (!target.htmlByRoute.has(cleanPath) && !target.fileSet.has(cleanPath)) {
        failures.push(`[${site.name}] ${relFile}: broken URL ${rawUrl}`);
      }
    }
  }
  const llmsEnPath = path.join(distDir, "llms.txt");
  const llmsEsPath = path.join(distDir, "es", "llms.txt");
  const llmsFullPath = path.join(distDir, "llms-full.txt");
  if (fs.existsSync(llmsEnPath) && fs.existsSync(llmsEsPath)) {
    const llmsEn = fs.readFileSync(llmsEnPath, "utf8");
    const llmsEs = fs.readFileSync(llmsEsPath, "utf8");
    if (!llmsEn.includes(`${site.domain}/es/llms.txt`)) {
      failures.push(`[${site.name}] llms.txt missing link to ${site.domain}/es/llms.txt`);
    }
    if (!llmsEs.includes(`${site.domain}/llms.txt`)) {
      failures.push(`[${site.name}] es/llms.txt missing link to ${site.domain}/llms.txt`);
    }
    if (site.name === "tisty") {
      for (const [label, body] of [["llms.txt", llmsEn], ["es/llms.txt", llmsEs]]) {
        const tokens = estimateTokens(body);
        if (body.length >= 11500 || tokens >= 2900) {
          failures.push(`[${site.name}] ${label} too large (${body.length} chars, ~${tokens} tokens; expected < 11500 chars / < 2900 tokens)`);
        }
      }
    }
    if (site.allowDocsAssets) {
      if (!/- Requires /.test(llmsEn)) failures.push(`[${site.name}] llms.txt missing OS requirements (- Requires ...)`);
      if (!/- Requiere /.test(llmsEs)) failures.push(`[${site.name}] es/llms.txt missing OS requirements (- Requiere ...)`);
      if (/^- (?:Microsoft Store|Direct download|Descarga directa):\s*https?:\/\//m.test(llmsEn) || /^- (?:Microsoft Store|Direct download|Descarga directa):\s*https?:\/\//m.test(llmsEs)) {
        failures.push(`[${site.name}] llms.txt / es/llms.txt still uses bare URLs in Install links`);
      }
      if (fs.existsSync(llmsFullPath)) {
        const llmsFull = fs.readFileSync(llmsFullPath, "utf8");
        if (!llmsFull.includes(`Source: ${site.domain}/pricing/`)) {
          failures.push(`[${site.name}] llms-full.txt missing pricing section`);
        }
        if (!llmsFull.includes(`Source: ${site.domain}/privacy/`)) {
          failures.push(`[${site.name}] llms-full.txt missing privacy section`);
        }
      }
    }
  }
  const feeds = files.filter((file) => file.endsWith(".xml") && !file.endsWith("sitemap.xml"));
  for (const feed of feeds) {
    const xml = fs.readFileSync(feed, "utf8");
    const name = path.relative(distDir, feed).replace(/\\/g, "/");
    if (!/<rss\b[\s\S]*<channel>/.test(xml)) failures.push(`[${site.name}] ${name} is not an RSS feed`);
    for (const [, link] of xml.matchAll(/<link>([^<]+)<\/link>/g)) {
      if (![...builtSites.keys()].some((domain) => link === domain || link.startsWith(`${domain}/`))) failures.push(`[${site.name}] ${name} links outside the sites: ${link}`);
    }
  }
  for (const file of files) {
    if (!/\.(?:html|xml|txt|json|webmanifest)$/.test(file)) continue;
    if (/rgdevment\.(?:dev|com)\b/.test(fs.readFileSync(file, "utf8"))) failures.push(`[${site.name}] ${path.relative(distDir, file)} still names the old rgdevment.dev domain`);
  }

  summary.push(`${site.name}: ${htmlFiles.length} pages OK`);
}

const measured = new Map();
for (const image of socialImages) {
  const domain = [...builtSites.keys()].find((one) => image.url.startsWith(`${one}/`));
  const owner = domain && builtSites.get(domain);
  const file = owner && decodeURIComponent(new URL(image.url).pathname);
  if (!owner || !owner.fileSet.has(file)) {
    failures.push(`[${image.site}] ${image.route}: og:image ${image.url} is not in any build`);
    continue;
  }
  const full = path.join(owner.distDir, file);
  if (!measured.has(full)) measured.set(full, await sharp(full).metadata());
  const { width, height } = measured.get(full);
  if (width !== 1200 || height !== 630 || image.width !== 1200 || image.height !== 630) {
    failures.push(`[${image.site}] ${image.route}: og:image is ${width}×${height}, declared ${image.width}×${image.height}; it must be 1200×630`);
  }
}

if (failures.length > 0) {
  console.error(`SEO verification FAILED (${failures.length} issues):`);
  for (const f of failures) console.error(`  - ${f}`);
  process.exit(1);
}

console.log(`SEO verification PASSED (${summary.join(" | ")})`);
