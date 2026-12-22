import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { ART_REDIRECTS } from "../src/hosts.ts";
import { isCalendarDate } from "./dates.mjs";
import { estimateTokens, extractUrlsFromLlms, findLlmsMarkupIssues } from "./llms-helpers.mjs";

export const SITES = [
  {
    name: "rgment",
    dir: "dist",
    domain: "https://rgment.dev",
    allowDocsAssets: false,
    alternateName: null,
    docSuffix: null,
  },
  {
    name: "tisty",
    dir: "dist-tisty",
    domain: "https://www.tisty.app",
    allowDocsAssets: true,
    alternateName: null,
    docSuffix: {
      en: " · Tisty documentation",
      es: " · Documentación de Tisty",
      enIndex: "Tisty documentation",
      esIndex: "Documentación de Tisty",
    },
  },
  {
    name: "tabear",
    dir: "dist-tabear",
    domain: "https://www.tabear.app",
    allowDocsAssets: true,
    alternateName: "LinkUnbound",
    docSuffix: {
      en: " · TaBear documentation",
      es: " · Documentación de TaBear",
      enIndex: "TaBear documentation",
      esIndex: "Documentación de TaBear",
    },
  },
  {
    name: "copanda",
    dir: "dist-copanda",
    domain: "https://www.copanda.app",
    allowDocsAssets: true,
    alternateName: "CopyPaste",
    docSuffix: {
      en: " · CoPanda documentation",
      es: " · Documentación de CoPanda",
      enIndex: "CoPanda documentation",
      esIndex: "Documentación de CoPanda",
    },
  },
];

const FULL_INDEX_ROBOTS = "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1";
const ISO_DURATION_RE = /^PT(?=\d)(?:\d+H)?(?:\d+M)?(?:\d+S)?$/;
const W3C_DATE_RE = /^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:\d{2}))?$/;
const OWN_HTTP_RE = /http:\/\/(?:www\.)?(?:tisty|tabear|copanda)\.app|http:\/\/rgment\.dev/gi;

const URL_CHILD_ORDER = new Map([
  ["loc", 0],
  ["xhtml:link", 1],
  ["lastmod", 2],
  ["changefreq", 3],
  ["priority", 4],
  ["image:image", 5],
  ["video:video", 6],
]);

const IMAGE_CHILD_ORDER = new Map([
  ["image:loc", 0],
  ["image:caption", 1],
  ["image:geo_location", 2],
  ["image:title", 3],
  ["image:license", 4],
]);

const VIDEO_CHILD_ORDER = new Map([
  ["video:thumbnail_loc", 0],
  ["video:title", 1],
  ["video:description", 2],
  ["video:content_loc", 3],
  ["video:player_loc", 4],
  ["video:duration", 5],
  ["video:expiration_date", 6],
  ["video:rating", 7],
  ["video:view_count", 8],
  ["video:publication_date", 9],
  ["video:family_friendly", 10],
  ["video:tag", 11],
  ["video:category", 12],
  ["video:restriction", 13],
  ["video:gallery_loc", 14],
  ["video:price", 15],
  ["video:requires_subscription", 16],
  ["video:uploader", 17],
  ["video:platform", 18],
  ["video:live", 19],
]);

function resolveInternalTarget(rawUrl, site, builtSites) {
  if (rawUrl.startsWith("/")) {
    return { target: builtSites.get(site.domain.replace(/\/$/, "")), pathAndTail: rawUrl };
  }
  for (const [domain, entry] of builtSites) {
    if (rawUrl === domain || rawUrl.startsWith(`${domain}/`)) {
      return { target: entry, pathAndTail: rawUrl.slice(domain.length) || "/" };
    }
  }
  return { target: null, pathAndTail: null };
}

export function walkFiles(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkFiles(full));
    else out.push(full);
  }
  return out;
}

export function parseRedirectSources(text) {
  const sources = new Set();
  const temporary = [];
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const [from, , code = "301"] = line.split(/\s+/);
    if (from && !from.includes("*")) sources.add(from);
    if (code === "302" && !from.startsWith("/update/") && !Object.hasOwn(ART_REDIRECTS, from)) temporary.push(line);
  }
  return { sources, temporary };
}

export function decodeEntities(text) {
  return String(text ?? "")
    .replace(/&quot;|&#34;/g, '"')
    .replace(/&#39;|&#x27;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

export function extractSitemapPaths(xml, domain) {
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

export function parseJsonLd(html) {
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
            if (hasNestedContext(node)) {
              errors.push(`nested JSON-LD @graph node (${node["@type"] ?? "unknown"}) still carries @context`);
            }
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

export function checkHeaders(site, headersText) {
  const failures = [];
  if (typeof headersText !== "string") {
    failures.push(`[${site.name}] missing _headers`);
    return failures;
  }
  const headerBlocks = new Map();
  let currentRoute = null;
  for (const line of headersText.split(/\r?\n/)) {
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
    if (!/^Vary:\s*Accept$/im.test(blockOf(htmlRoute))) {
      failures.push(`[${site.name}] _headers ${htmlRoute} must send Vary: Accept`);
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
  if (!/^Content-Type:\s*text\/markdown;\s*charset=utf-8$/im.test(blockOf("/*.md"))) {
    failures.push(`[${site.name}] _headers /*.md must send Content-Type: text/markdown; charset=utf-8`);
  }
  if (!/^X-Robots-Tag:\s*noindex$/im.test(blockOf("/*.md"))) {
    failures.push(`[${site.name}] _headers /*.md must send X-Robots-Tag: noindex`);
  }
  return failures;
}

function routeRuleMatches(rule, route) {
  if (rule.endsWith("*")) return route.startsWith(rule.slice(0, -1));
  return route === rule;
}

export function checkRoutesJson(site, routesText, htmlByRoute = null) {
  const failures = [];
  if (typeof routesText !== "string") {
    failures.push(`[${site.name}] missing _routes.json`);
    return failures;
  }
  let parsed;
  try {
    parsed = JSON.parse(routesText);
  } catch (e) {
    failures.push(`[${site.name}] invalid _routes.json (${e.message})`);
    return failures;
  }
  if (parsed?.version !== 1 || !Array.isArray(parsed.include) || !Array.isArray(parsed.exclude)) {
    failures.push(`[${site.name}] _routes.json must declare version: 1 with include and exclude arrays`);
    return failures;
  }
  if (!parsed.include.includes("/*")) {
    failures.push(`[${site.name}] _routes.json must include "/*"`);
  }
  if (!parsed.exclude.includes("/_astro/*")) {
    failures.push(`[${site.name}] _routes.json must exclude "/_astro/*"`);
  }
  const allRules = [...parsed.include, ...parsed.exclude];
  if (allRules.length > 100) {
    failures.push(`[${site.name}] _routes.json exceeds Cloudflare's 100-rule limit (${allRules.length})`);
  }
  for (const rule of allRules) {
    if (typeof rule !== "string" || !rule.startsWith("/") || rule.length > 100) {
      failures.push(`[${site.name}] _routes.json invalid rule "${rule}" (must start with / and be <= 100 chars)`);
    } else if (rule.includes("*") && (!rule.endsWith("*") || rule.indexOf("*") !== rule.length - 1)) {
      failures.push(`[${site.name}] _routes.json rule "${rule}" may only use a single trailing "*" wildcard`);
    }
  }
  if (htmlByRoute) {
    for (const [route, html] of htmlByRoute) {
      if (route === "/404.html") continue;
      const robots = (html.match(/<meta name="robots" content="([^"]*)"/i)?.[1] ?? "").toLowerCase();
      if (robots.includes("noindex")) continue;
      const blockedBy = parsed.exclude.find((rule) => typeof rule === "string" && routeRuleMatches(rule, route));
      if (blockedBy) {
        failures.push(`[${site.name}] _routes.json exclude rule "${blockedBy}" accidentally blocks HTML route ${route}`);
      }
    }
  }
  return failures;
}

export function checkMarkdownPages(site, distDir, htmlByRoute, fileSet) {
  const failures = [];
  const domainPrefix = site.domain.replace(/\/$/, "");
  for (const [route, html] of htmlByRoute) {
    const robots = (html.match(/<meta name="robots" content="([^"]*)"/i)?.[1] ?? "").toLowerCase();
    const isIndexable = route !== "/404.html" && !robots.includes("noindex");
    const mdRel = route === "/" ? "/index.md" : `${route}index.md`;
    const altMatch = html.match(/<link rel="alternate" type="text\/markdown" href="([^"]+)"/i);

    if (!isIndexable) {
      if (altMatch) failures.push(`[${site.name}] ${route}: noindex page must not emit alternate text/markdown link`);
      if (route !== "/404.html" && fileSet.has(mdRel)) {
        failures.push(`[${site.name}] ${route}: noindex page must not emit ${mdRel}`);
      }
      continue;
    }

    const expectedHref = `${domainPrefix}${mdRel}`;
    if (!altMatch || altMatch[1] !== expectedHref) {
      failures.push(`[${site.name}] ${route}: missing or mismatched <link rel="alternate" type="text/markdown" href="${expectedHref}">`);
    }
    if (!fileSet.has(mdRel)) {
      failures.push(`[${site.name}] ${route}: missing generated Markdown file ${mdRel}`);
      continue;
    }
    const mdText = fs.readFileSync(path.join(distDir, mdRel.slice(1)), "utf8");
    if (!mdText.startsWith("---\n")) {
      failures.push(`[${site.name}] ${mdRel}: missing YAML front matter`);
    }
    const body = mdText.replace(/^---\n[\s\S]*?\n---\n*/, "").trim();
    if (body.length < 80) {
      failures.push(`[${site.name}] ${mdRel}: Markdown body too short (${body.length} chars)`);
    }
    if (/<(?:script|style|svg)\b/i.test(body)) {
      failures.push(`[${site.name}] ${mdRel}: leaked raw HTML <script>/<style>/<svg> tag`);
    }
  }
  return failures;
}

function checkXmlTagOrder(tags, orderMap, allowRepeats = new Set()) {
  let prevRank = -1;
  for (const tag of tags) {
    const rank = orderMap.get(tag);
    if (rank === undefined) return `unexpected tag <${tag}>`;
    if (rank < prevRank || (rank === prevRank && !allowRepeats.has(tag))) {
      return `XSD order violation at <${tag}>`;
    }
    prevRank = rank;
  }
  return null;
}

export function checkSitemap(site, sitemapXml, { fileSet, htmlByRoute, redirectsText = null, baseSitemapXml = null }) {
  const failures = [];
  if (typeof sitemapXml !== "string") {
    failures.push(`[${site.name}] missing sitemap.xml`);
    return failures;
  }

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
    if (!loc.startsWith(`${domainPrefix}/`)) {
      failures.push(`[${site.name}] sitemap.xml <loc> outside site domain: ${loc}`);
    }
    const lastmod = block.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1]?.trim() ?? "";
    if (!isCalendarDate(lastmod)) {
      failures.push(`[${site.name}] sitemap.xml URL missing valid YYYY-MM-DD <lastmod>: ${loc}`);
    }

    const shallowBlock = block
      .replace(/<image:image>[\s\S]*?<\/image:image>/g, "<image:image/>")
      .replace(/<video:video>[\s\S]*?<\/video:video>/g, "<video:video/>");
    const urlTags = [...shallowBlock.matchAll(/<([a-z][a-z0-9:_-]*)(?=[\s/>])/gi)].map((m) => m[1]);
    const urlOrderErr = checkXmlTagOrder(urlTags, URL_CHILD_ORDER, new Set(["xhtml:link", "image:image", "video:video"]));
    if (urlOrderErr) {
      failures.push(`[${site.name}] sitemap.xml <url> ${urlOrderErr} for ${loc}`);
    }

    for (const [, imgBlock] of block.matchAll(/<image:image>([\s\S]*?)<\/image:image>/g)) {
      const imgTags = [...imgBlock.matchAll(/<(image:[a-z_]+)(?=[\s/>])/g)].map((m) => m[1]);
      if (!imgTags.includes("image:loc")) {
        failures.push(`[${site.name}] sitemap.xml <image:image> missing <image:loc> for ${loc}`);
      }
      const imgOrderErr = checkXmlTagOrder(imgTags, IMAGE_CHILD_ORDER);
      if (imgOrderErr) {
        failures.push(`[${site.name}] sitemap.xml <image:image> ${imgOrderErr} for ${loc}`);
      }
    }

    for (const [, vidBlock] of block.matchAll(/<video:video>([\s\S]*?)<\/video:video>/g)) {
      const vidTags = [...vidBlock.matchAll(/<(video:[a-z_]+)(?=[\s/>])/g)].map((m) => m[1]);
      const missingReq = ["video:thumbnail_loc", "video:title", "video:description"].filter((t) => !vidTags.includes(t));
      if (!vidTags.includes("video:content_loc") && !vidTags.includes("video:player_loc")) {
        missingReq.push("video:content_loc");
      }
      if (missingReq.length) {
        failures.push(`[${site.name}] sitemap.xml <video:video> missing ${missingReq.join(", ")} for ${loc}`);
      }
      const vidOrderErr = checkXmlTagOrder(vidTags, VIDEO_CHILD_ORDER, new Set(["video:tag"]));
      if (vidOrderErr) {
        failures.push(`[${site.name}] sitemap.xml <video:video> ${vidOrderErr} for ${loc}`);
      }
      for (const [, pub] of vidBlock.matchAll(/<video:publication_date>([^<]+)<\/video:publication_date>/g)) {
        const trimmedPub = pub.trim();
        if (!W3C_DATE_RE.test(trimmedPub) || !isCalendarDate(trimmedPub.slice(0, 10))) {
          failures.push(`[${site.name}] sitemap.xml invalid <video:publication_date>: ${pub}`);
        }
      }
    }

    for (const [, mediaUrl] of block.matchAll(
      /<(?:image:loc|video:thumbnail_loc|video:content_loc)>([^<]+)<\/(?:image:loc|video:thumbnail_loc|video:content_loc)>/g,
    )) {
      const cleanUrl = decodeEntities(mediaUrl.trim());
      if (!cleanUrl.startsWith(`${domainPrefix}/`)) {
        failures.push(`[${site.name}] sitemap.xml media URL outside site domain: ${cleanUrl}`);
        continue;
      }
      const mediaPath = decodeURIComponent(new URL(cleanUrl).pathname);
      if (!fileSet.has(mediaPath)) {
        failures.push(`[${site.name}] sitemap.xml media URL missing from build: ${mediaPath}`);
      }
    }
    for (const [, dur] of block.matchAll(/<video:duration>([^<]+)<\/video:duration>/g)) {
      if (!/^\d+$/.test(dur.trim()) || Number(dur.trim()) <= 0) {
        failures.push(`[${site.name}] sitemap.xml invalid <video:duration>: ${dur}`);
      }
    }
  }

  const sitemapRoutes = extractSitemapPaths(sitemapXml, site.domain);
  if (!sitemapRoutes.includes("/") || !sitemapRoutes.includes("/es/")) {
    failures.push(`[${site.name}] sitemap.xml must list / and /es/`);
  }

  for (const p of sitemapRoutes) {
    if (!htmlByRoute.has(p)) {
      failures.push(`[${site.name}] sitemap.xml URL does not match a built HTML route: ${p}`);
    }
  }

  if (typeof redirectsText === "string") {
    const { sources, temporary } = parseRedirectSources(redirectsText);
    for (const line of temporary) {
      failures.push(`[${site.name}] temporary 302 redirect in _redirects: ${line}`);
    }
    for (const p of sitemapRoutes) {
      if (sources.has(p) || sources.has(p.replace(/\/$/, ""))) {
        failures.push(`[${site.name}] sitemap.xml URL is also redirected in _redirects: ${p}`);
      }
    }
  }

  if (typeof baseSitemapXml === "string") {
    const base = new Set(extractSitemapPaths(baseSitemapXml, site.domain));
    const now = new Set(sitemapRoutes);
    for (const gone of [...base].filter((one) => !now.has(one))) {
      failures.push(`[${site.name}] sitemap lost ${gone}, which the base branch lists`);
    }
    for (const added of [...now].filter((one) => !base.has(one))) {
      failures.push(`[${site.name}] sitemap gained ${added}, which the base branch does not list`);
    }
  }

  return failures;
}

export function checkRobots(site, robotsText) {
  const failures = [];
  if (typeof robotsText !== "string") {
    failures.push(`[${site.name}] missing robots.txt`);
    return failures;
  }
  const robotsGroups = new Map();
  let currentAgent = null;
  for (const rawLine of robotsText.split(/\r?\n/)) {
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
  return failures;
}

export function checkLlmsFiles(site, llmsByRelPath, builtSites) {
  const failures = [];
  const llmsFiles = ["llms.txt", "es/llms.txt", "llms-full.txt"];
  for (const relFile of llmsFiles) {
    const content = llmsByRelPath.get(relFile);
    if (typeof content !== "string") {
      failures.push(`[${site.name}] missing ${relFile}`);
      continue;
    }
    if (!content.includes(site.domain)) {
      failures.push(`[${site.name}] ${relFile} does not name ${site.domain}`);
    }
    const badLlmsHttp = content.match(OWN_HTTP_RE);
    if (badLlmsHttp) {
      failures.push(`[${site.name}] ${relFile} contains insecure own-domain link ${badLlmsHttp[0]}`);
    }
    for (const issue of findLlmsMarkupIssues(content)) {
      failures.push(`[${site.name}] ${relFile}: ${issue}`);
    }
    for (const rawUrl of extractUrlsFromLlms(content)) {
      const { target, pathAndTail } = resolveInternalTarget(rawUrl, site, builtSites);
      if (!target || !pathAndTail) continue;
      const cleanPath = pathAndTail.split("#")[0].split("?")[0] || "/";
      if (target.redirectSources?.has(cleanPath) || target.redirectSources?.has(cleanPath.replace(/\/$/, ""))) {
        failures.push(`[${site.name}] ${relFile}: URL ${rawUrl} goes through a redirect`);
      } else if (!target.htmlByRoute.has(cleanPath) && !target.fileSet.has(cleanPath)) {
        failures.push(`[${site.name}] ${relFile}: broken URL ${rawUrl}`);
      }
    }
  }

  const llmsEn = llmsByRelPath.get("llms.txt");
  const llmsEs = llmsByRelPath.get("es/llms.txt");
  const llmsFull = llmsByRelPath.get("llms-full.txt");
  if (typeof llmsEn === "string" && typeof llmsEs === "string") {
    if (!llmsEn.includes(`${site.domain}/es/llms.txt`)) {
      failures.push(`[${site.name}] llms.txt missing link to ${site.domain}/es/llms.txt`);
    }
    if (!llmsEs.includes(`${site.domain}/llms.txt`)) {
      failures.push(`[${site.name}] es/llms.txt missing link to ${site.domain}/llms.txt`);
    }
    if (site.name === "tisty") {
      for (const [label, body] of [
        ["llms.txt", llmsEn],
        ["es/llms.txt", llmsEs],
      ]) {
        const tokens = estimateTokens(body);
        if (body.length >= 11500 || tokens >= 2900) {
          failures.push(
            `[${site.name}] ${label} too large (${body.length} chars, ~${tokens} tokens; expected < 11500 chars / < 2900 tokens)`,
          );
        }
      }
    }
    if (site.allowDocsAssets) {
      if (!/- Requires /.test(llmsEn)) failures.push(`[${site.name}] llms.txt missing OS requirements (- Requires ...)`);
      if (!/- Requiere /.test(llmsEs)) failures.push(`[${site.name}] es/llms.txt missing OS requirements (- Requiere ...)`);
      if (typeof llmsFull === "string") {
        if (!llmsFull.includes(`Source: ${site.domain}/pricing/`)) {
          failures.push(`[${site.name}] llms-full.txt missing pricing section`);
        }
        if (!llmsFull.includes(`Source: ${site.domain}/privacy/`)) {
          failures.push(`[${site.name}] llms-full.txt missing privacy section`);
        }
      }
    }
  }
  return failures;
}

export function checkPageJsonLd(site, route, html, ldNodes, { is404, fileSet }) {
  const failures = [];
  const domainPrefix = site.domain.replace(/\/$/, "");
  const isDocRoute = route.startsWith("/docs/") || route.startsWith("/es/ayuda/");

  if (!is404) {
    const website = ldNodes.find((one) => one["@type"] === "WebSite");
    if (!website?.url || !website?.name || !website?.description) {
      failures.push(`[${site.name}] ${route}: WebSite in JSON-LD missing url, name, or description`);
    } else if (site.alternateName && website.alternateName !== site.alternateName) {
      failures.push(
        `[${site.name}] ${route}: WebSite in JSON-LD alternateName is "${website.alternateName ?? ""}", expected "${site.alternateName}"`,
      );
    }

    const person = ldNodes.find((one) => one["@type"] === "Person");
    if (!person?.name) {
      failures.push(`[${site.name}] ${route}: no Person in JSON-LD`);
    } else if (
      !Array.isArray(person.sameAs) ||
      !person.sameAs.length ||
      !person.sameAs.every((one) => /^https:\/\/[^/]+\.[a-z]{2,}\//i.test(one))
    ) {
      failures.push(`[${site.name}] ${route}: Person.sameAs must list real https profile URLs`);
    }

    if (route === "/docs/faq/" || route === "/es/ayuda/preguntas-frecuentes/") {
      const faqNode = ldNodes.find((one) => one["@type"] === "FAQPage");
      if (!faqNode || !Array.isArray(faqNode.mainEntity) || faqNode.mainEntity.length === 0) {
        failures.push(`[${site.name}] ${route}: FAQ doc page missing non-empty FAQPage JSON-LD`);
      }
    }

    if (site.allowDocsAssets && (route === "/" || route === "/es/")) {
      if (!ldNodes.some((one) => one["@type"] === "SoftwareApplication")) {
        failures.push(`[${site.name}] ${route}: app home page missing SoftwareApplication in JSON-LD`);
      }
    }

    if (site.allowDocsAssets && isDocRoute) {
      if (!ldNodes.some((one) => one["@type"] === "TechArticle")) {
        failures.push(`[${site.name}] ${route}: doc page missing TechArticle in JSON-LD`);
      }
    }
  }

  const videoObjects = [];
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
        failures.push(
          `[${site.name}] ${route}: SoftwareApplication.releaseNotes should point to canonical /changelog/, not noindex mirror`,
        );
      }
      const shots = Array.isArray(obj.screenshot) ? obj.screenshot : obj.screenshot ? [obj.screenshot] : [];
      if (
        !shots.length ||
        !shots.every((s) => s && typeof s === "object" && s["@type"] === "ImageObject" && s.contentUrl && s.width > 0 && s.height > 0)
      ) {
        failures.push(`[${site.name}] ${route}: SoftwareApplication.screenshot must be ImageObject(s) with contentUrl, width, and height`);
      } else if (fileSet) {
        for (const s of shots) {
          if (String(s.contentUrl).startsWith(`${domainPrefix}/`)) {
            const shotPath = decodeURIComponent(new URL(s.contentUrl).pathname);
            if (!fileSet.has(shotPath)) {
              failures.push(`[${site.name}] ${route}: SoftwareApplication.screenshot contentUrl missing from build: ${shotPath}`);
            }
          }
        }
      }
    }
    if (obj.about?.["@id"] && !obj.about?.["@type"]) {
      failures.push(`[${site.name}] ${route}: unresolved about @id without @type`);
    }
    if (obj["@type"] === "BlogPosting") {
      if (!obj.dateModified || !obj.isPartOf || !obj.wordCount || !obj.timeRequired) {
        failures.push(`[${site.name}] ${route}: BlogPosting missing dateModified, isPartOf, wordCount, or timeRequired`);
      }
    }
    if (obj["@type"] === "VideoObject") videoObjects.push(obj);
    if ("video" in obj && obj.video !== undefined) {
      const nested = Array.isArray(obj.video) ? obj.video : [obj.video];
      for (const v of nested) videoObjects.push(v);
    }
    if (obj["@type"] === "FAQPage") {
      if (!obj.inLanguage || !obj.isPartOf || !Array.isArray(obj.mainEntity) || !obj.mainEntity.length) {
        failures.push(`[${site.name}] ${route}: FAQPage missing inLanguage, isPartOf, or mainEntity`);
      }
    }
    if (obj["@type"] === "TechArticle" && isDocRoute) {
      if (
        !(typeof obj.wordCount === "number" && obj.wordCount > 0) ||
        !obj.articleSection ||
        !isCalendarDate(String(obj.datePublished ?? "")) ||
        !isCalendarDate(String(obj.dateModified ?? ""))
      ) {
        failures.push(`[${site.name}] ${route}: Doc TechArticle missing wordCount, articleSection, datePublished, or dateModified`);
      }
    }
  }

  if (!is404 && /<video\b/i.test(html) && videoObjects.length === 0) {
    failures.push(`[${site.name}] ${route}: page contains <video> without VideoObject in JSON-LD`);
  }
  for (const v of videoObjects) {
    if (
      !v ||
      typeof v !== "object" ||
      v["@type"] !== "VideoObject" ||
      typeof v.encodingFormat !== "string" ||
      !/^video\/[a-z0-9.+-]+$/i.test(v.encodingFormat) ||
      !ISO_DURATION_RE.test(String(v.duration ?? ""))
    ) {
      failures.push(`[${site.name}] ${route}: VideoObject missing valid encodingFormat or ISO-8601 duration`);
    }
  }

  return failures;
}

function checkPageLinks(site, route, html, builtSites) {
  const failures = [];
  for (const m of html.matchAll(/href="([^"]+)"/g)) {
    const raw = m[1];
    if (raw.startsWith("//") || raw.startsWith("/_astro/") || raw.startsWith("/pagefind/") || raw.startsWith("#")) continue;
    const { target, pathAndTail } = resolveInternalTarget(raw, site, builtSites);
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
  return failures;
}

function checkRevealMarkup(site, route, html) {
  const failures = [];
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
    const decoded = decodeEntities(typed[1]);
    let roles = null;
    try {
      roles = JSON.parse(decoded);
      if (!Array.isArray(roles) || typeof roles[0] !== "string") throw new Error("not a list");
    } catch {
      roles = null;
      failures.push(`[${site.name}] ${route}: data-type is not a JSON list of roles: ${typed[1].slice(0, 80)}`);
    }
    if (roles && typed[2].trim() !== roles[0]) {
      failures.push(`[${site.name}] ${route}: typed role starts as "${typed[2]}", not "${roles[0]}"`);
    }
  }
  return failures;
}

export function canonicalOf(html) {
  return html.match(/<link rel="canonical" href="([^"]+)"/)?.[1] ?? null;
}

export function checkPageHtml(site, route, html, ctx) {
  const { builtSites, htmlByRoute, fileSet, pointedAt, titlesSeen, descriptionsSeen } = ctx;
  const failures = [];
  let socialImage = null;
  const is404 = route === "/404.html";
  const domainPrefix = site.domain.replace(/\/$/, "");

  for (const tag of html.match(/<img\s[^>]*>/gi) ?? []) {
    const missing = [
      /\salt(?:=|(?=[\s/>]))/i.test(tag) ? null : "alt",
      /\swidth="[1-9]\d*"/i.test(tag) ? null : "width",
      /\sheight="[1-9]\d*"/i.test(tag) ? null : "height",
    ].filter(Boolean);
    if (missing.length) failures.push(`[${site.name}] ${route}: <img> without ${missing.join(", ")}: ${tag.slice(0, 120)}`);
    if (/\bdata-src(?:set)?=/i.test(tag)) {
      failures.push(`[${site.name}] ${route}: <img> uses JS-only data-src/data-srcset: ${tag.slice(0, 120)}`);
    }
    if (/rgdevment(?:-white)?\.svg/i.test(tag) && /\balt="[^"]+"/i.test(tag)) {
      failures.push(`[${site.name}] ${route}: Logo <img> must use empty alt="" to avoid duplicate alt text`);
    }
  }
  if (/<source\b[^>]*\bdata-src(?:set)?=/i.test(html)) {
    failures.push(`[${site.name}] ${route}: <source> uses JS-only data-src/data-srcset`);
  }
  if (!html.includes('rel="apple-touch-icon" href="/apple-touch-icon.png"')) {
    failures.push(`[${site.name}] ${route}: missing <link rel="apple-touch-icon" href="/apple-touch-icon.png">`);
  }
  if (
    !/<link rel="alternate" type="text\/plain"[^>]*href="\/llms\.txt"/i.test(html) ||
    !/<link rel="alternate" type="text\/plain"[^>]*href="\/es\/llms\.txt"/i.test(html)
  ) {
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
    if (!canonical.startsWith(`${domainPrefix}/`)) {
      failures.push(`[${site.name}] ${route}: mirror canonical ${canonical} must stay on ${site.domain}`);
    } else {
      const targetPath = canonical.slice(domainPrefix.length) || "/";
      if (!htmlByRoute.has(targetPath)) {
        failures.push(`[${site.name}] ${route}: mirror canonical ${canonical} does not match a built HTML route`);
      }
      if ((route === "/es/" || route.startsWith("/es/")) && (targetPath === "/es/" || targetPath.startsWith("/es/"))) {
        failures.push(`[${site.name}] ${route}: Spanish mirror canonical ${canonical} must point to English original`);
      }
    }
  } else if (noindex) {
    failures.push(`[${site.name}] ${route}: noindex page must have a non-self canonical pointing to its primary route`);
  } else if (robots !== FULL_INDEX_ROBOTS) {
    failures.push(`[${site.name}] ${route}: indexable page missing full robots directives, got "${robots}"`);
  }

  const meta = (kind, name) => html.match(new RegExp(`<meta ${kind}="${name}" content="([^"]*)"`, "i"))?.[1];
  const rawTitle = html.match(/<title>([^<]*)<\/title>/i)?.[1]?.trim() ?? "";
  const rawDesc = meta("name", "description")?.trim() ?? "";
  const ogImg = meta("property", "og:image") ?? "";

  if (!is404) {
    const decodedDesc = decodeEntities(rawDesc);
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

  failures.push(...checkRevealMarkup(site, route, html));

  const { nodes: ldNodes, errors: ldParseErrors } = parseJsonLd(html);
  for (const err of ldParseErrors) failures.push(`[${site.name}] ${route}: ${err}`);

  if (!is404) {
    for (const name of ["og:title", "og:description", "og:image", "og:image:alt", "og:locale"]) {
      if (!meta("property", name)?.trim()) failures.push(`[${site.name}] ${route}: missing ${name}`);
    }
    if (meta("name", "twitter:card") !== "summary_large_image") {
      failures.push(`[${site.name}] ${route}: twitter:card is not summary_large_image`);
    }
    if ((!noindex || isMirror) && meta("property", "og:url") !== canonical) {
      failures.push(`[${site.name}] ${route}: og:url ${meta("property", "og:url")} differs from canonical ${canonical}`);
    }

    const htmlLang = html.match(/<html[^>]*\slang="([^"]+)"/i)?.[1] ?? "";
    const ogLocale = meta("property", "og:locale") ?? "";
    const expectedLang = route === "/es/" || route.startsWith("/es/") ? "es" : "en";
    const expectedLocale = htmlLang === "es" ? "es_ES" : htmlLang === "en" ? "en_US" : null;
    if (htmlLang !== expectedLang) {
      failures.push(`[${site.name}] ${route}: html[lang]="${htmlLang}" does not match route language "${expectedLang}"`);
    }
    if (!expectedLocale || ogLocale !== expectedLocale) {
      failures.push(
        `[${site.name}] ${route}: html[lang]="${htmlLang}" conflicts with og:locale="${ogLocale}" (expected ${expectedLocale ?? "en_US/es_ES"})`,
      );
    }

    if (ogImg) {
      socialImage = {
        site: site.name,
        route,
        url: ogImg,
        width: Number(meta("property", "og:image:width")),
        height: Number(meta("property", "og:image:height")),
      };
    }

    if (!noindex && rawTitle && rawDesc) {
      for (const [seen, value, label] of [
        [titlesSeen, rawTitle, "title"],
        [descriptionsSeen, rawDesc, "description"],
      ]) {
        if (seen.has(value)) failures.push(`[${site.name}] ${route}: same ${label} as ${seen.get(value)}`);
        else seen.set(value, route);
      }
    }
  }

  failures.push(...checkPageJsonLd(site, route, html, ldNodes, { is404, fileSet }));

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

  const title = decodeEntities(rawTitle);
  if (!is404 && title.length < 25) {
    failures.push(`[${site.name}] ${route}: title too short (${title.length} chars): "${title}"`);
  }
  if (site.docSuffix) {
    if (route === "/docs/" && !title.startsWith(site.docSuffix.enIndex)) {
      failures.push(`[${site.name}] ${route}: docs index title must start with "${site.docSuffix.enIndex}", got "${title}"`);
    } else if (route === "/es/ayuda/" && !title.startsWith(site.docSuffix.esIndex)) {
      failures.push(`[${site.name}] ${route}: Spanish docs index title must start with "${site.docSuffix.esIndex}", got "${title}"`);
    } else if (route.startsWith("/docs/") && route !== "/docs/" && !title.endsWith(site.docSuffix.en)) {
      failures.push(`[${site.name}] ${route}: doc title must end with "${site.docSuffix.en}", got "${title}"`);
    } else if (route.startsWith("/es/ayuda/") && route !== "/es/ayuda/" && !title.endsWith(site.docSuffix.es)) {
      failures.push(`[${site.name}] ${route}: Spanish doc title must end with "${site.docSuffix.es}", got "${title}"`);
    }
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
    if (/\/(?:(?:[a-z]+-)?social(?:-es)?|og\/(?:tisty|tabear|copanda)-(?:en|es))\.png$/i.test(ogImg)) {
      failures.push(`[${site.name}] ${route}: page falls back to generic ${ogImg}`);
    }
  }

  if (route.startsWith("/news/") || route.startsWith("/es/noticias/")) {
    const isStory = route !== "/news/" && route !== "/es/noticias/";
    if (isStory) {
      if (/\/(?:(?:[a-z]+-)?social(?:-es)?|og\/[a-z]+-(?:en|es))\.png$/i.test(ogImg)) {
        failures.push(`[${site.name}] ${route}: news article falls back to generic ${ogImg}`);
      }
    }
    if (
      /(?:alt|aria-label)="[^"]*&#x27;[^"]*"|property="(?:og|twitter):image:alt" content="[^"]*&#x27;[^"]*"|name="twitter:image:alt" content="[^"]*&#x27;[^"]*"/i.test(
        html,
      )
    ) {
      failures.push(`[${site.name}] ${route}: image/video alt metadata contains escaped apostrophe &#x27;`);
    }
  }

  const badHttp = html.match(OWN_HTTP_RE);
  if (badHttp) {
    failures.push(`[${site.name}] ${route}: insecure own-domain link ${badHttp[0]}`);
  }

  failures.push(...checkPageLinks(site, route, html, builtSites));

  return { failures, socialImage };
}

async function checkSiteAssets(site, distDir, files, htmlByRoute, builtSites) {
  const failures = [];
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

  const securityTxt = path.join(distDir, ".well-known", "security.txt");
  if (!fs.existsSync(securityTxt)) {
    failures.push(`[${site.name}] missing .well-known/security.txt`);
  } else {
    const sec = fs.readFileSync(securityTxt, "utf8");
    if (!/^Contact:\s+\S+/m.test(sec) || !/^Expires:\s+\d{4}-\d{2}-\d{2}T/m.test(sec)) {
      failures.push(`[${site.name}] .well-known/security.txt missing required RFC 9116 Contact or Expires`);
    }
  }

  const touchIconPath = path.join(distDir, "apple-touch-icon.png");
  if (!fs.existsSync(touchIconPath)) {
    failures.push(`[${site.name}] missing /apple-touch-icon.png`);
  } else {
    const touchMeta = await sharp(touchIconPath).metadata();
    if (touchMeta.width !== 180 || touchMeta.height !== 180) {
      failures.push(`[${site.name}] /apple-touch-icon.png is ${touchMeta.width}×${touchMeta.height}, expected 180×180`);
    }
  }

  const manifestPath = path.join(distDir, "site.webmanifest");
  if (!fs.existsSync(manifestPath)) {
    failures.push(`[${site.name}] missing site.webmanifest`);
  } else {
    const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
    if (manifest.theme_color !== "#faf8f4") {
      failures.push(`[${site.name}] site.webmanifest theme_color is ${manifest.theme_color}, expected #faf8f4`);
    }
    const sizes = new Set((manifest.icons ?? []).map((i) => i.sizes));
    if (!sizes.has("192x192") || !sizes.has("512x512")) {
      failures.push(`[${site.name}] site.webmanifest missing 192x192 or 512x512 icons`);
    }
  }

  const feeds = files.filter((file) => file.endsWith(".xml") && !file.endsWith("sitemap.xml"));
  for (const feed of feeds) {
    const xml = fs.readFileSync(feed, "utf8");
    const name = path.relative(distDir, feed).replace(/\\/g, "/");
    if (!/<rss\b[\s\S]*<channel>/.test(xml)) failures.push(`[${site.name}] ${name} is not an RSS feed`);
    for (const [, link] of xml.matchAll(/<link>([^<]+)<\/link>/g)) {
      if (![...builtSites.keys()].some((domain) => link === domain || link.startsWith(`${domain}/`))) {
        failures.push(`[${site.name}] ${name} links outside the sites: ${link}`);
      }
    }
  }

  for (const file of files) {
    if (!/\.(?:html|xml|txt|json|webmanifest)$/.test(file)) continue;
    if (/rgdevment\.(?:dev|com)\b/.test(fs.readFileSync(file, "utf8"))) {
      failures.push(`[${site.name}] ${path.relative(distDir, file)} still names the old rgdevment.dev domain`);
    }
  }

  return failures;
}

async function checkSocialImages(socialImages, builtSites) {
  const failures = [];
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
      failures.push(
        `[${image.site}] ${image.route}: og:image is ${width}×${height}, declared ${image.width}×${image.height}; it must be 1200×630`,
      );
    }
  }
  return failures;
}

export async function verifyBuiltSites({ root = process.cwd(), sites = SITES, sitemapBase = process.env.SITEMAP_BASE } = {}) {
  const failures = [];
  const summary = [];
  const socialImages = [];
  const builtSites = new Map();

  for (const site of sites) {
    const distDir = path.join(root, site.dir);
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
    const redirectSources = fs.existsSync(redirectsFile)
      ? parseRedirectSources(fs.readFileSync(redirectsFile, "utf8")).sources
      : new Set();
    builtSites.set(site.domain.replace(/\/$/, ""), { site, distDir, files, htmlFiles, htmlByRoute, fileSet, redirectSources });
  }

  for (const { site, distDir, files, htmlFiles, htmlByRoute, fileSet } of builtSites.values()) {
    failures.push(...(await checkSiteAssets(site, distDir, files, htmlByRoute, builtSites)));

    const readIfExists = (rel) => {
      const full = path.join(distDir, rel);
      return fs.existsSync(full) ? fs.readFileSync(full, "utf8") : null;
    };

    failures.push(...checkHeaders(site, readIfExists("_headers")));
    failures.push(...checkRoutesJson(site, readIfExists("_routes.json"), htmlByRoute));
    failures.push(...checkMarkdownPages(site, distDir, htmlByRoute, fileSet));

    let baseSitemapXml = null;
    if (sitemapBase) {
      const baseFile = path.join(sitemapBase, `${site.dir}-sitemap.xml`);
      if (!fs.existsSync(baseFile)) failures.push(`[${site.name}] no base sitemap at ${baseFile}`);
      else baseSitemapXml = fs.readFileSync(baseFile, "utf8");
    }

    failures.push(
      ...checkSitemap(site, readIfExists("sitemap.xml"), {
        fileSet,
        htmlByRoute,
        redirectsText: readIfExists("_redirects"),
        baseSitemapXml,
      }),
    );

    failures.push(...checkRobots(site, readIfExists("robots.txt")));

    if (site.allowDocsAssets) {
      for (const faqRoute of ["/docs/faq/", "/es/ayuda/preguntas-frecuentes/"]) {
        if (!htmlByRoute.has(faqRoute)) {
          failures.push(`[${site.name}] missing required FAQ doc route: ${faqRoute}`);
        }
      }
    }

    const titlesSeen = new Map();
    const descriptionsSeen = new Map();
    const pointedAt = new Set();
    for (const [other, html] of htmlByRoute) {
      const target = canonicalOf(html);
      if (target && target !== `${site.domain}${other}`) pointedAt.add(target);
    }

    for (const [route, html] of htmlByRoute) {
      const res = checkPageHtml(site, route, html, {
        builtSites,
        htmlByRoute,
        fileSet,
        pointedAt,
        titlesSeen,
        descriptionsSeen,
      });
      failures.push(...res.failures);
      if (res.socialImage) socialImages.push(res.socialImage);
    }

    const llmsByRelPath = new Map();
    for (const rel of ["llms.txt", "es/llms.txt", "llms-full.txt"]) {
      const content = readIfExists(rel);
      if (content !== null) llmsByRelPath.set(rel, content);
    }
    failures.push(...checkLlmsFiles(site, llmsByRelPath, builtSites));

    summary.push(`${site.name}: ${htmlFiles.length} pages OK`);
  }

  failures.push(...(await checkSocialImages(socialImages, builtSites)));
  return { failures, summary };
}
