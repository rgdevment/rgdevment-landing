import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { after, before, describe, it } from "node:test";
import sharp from "sharp";
import {
  SITES,
  checkHeaders,
  checkLlmsFiles,
  checkMarkdownPages,
  checkPageHtml,
  checkPageJsonLd,
  checkRobots,
  checkRoutesJson,
  checkSitemap,
  parseJsonLd,
  verifyBuiltSites,
} from "../scripts/seo-checks.mjs";

const RGMENT = SITES.find((s) => s.name === "rgment");
const TISTY = SITES.find((s) => s.name === "tisty");
const COPANDA = SITES.find((s) => s.name === "copanda");
const TABEAR = SITES.find((s) => s.name === "tabear");

const FULL_ROBOTS = "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1";

function baseWebsite(site) {
  return {
    "@type": "WebSite",
    url: `${site.domain}/`,
    name: site.name,
    description: `${site.name} official website`,
    ...(site.alternateName ? { alternateName: site.alternateName } : {}),
  };
}

function basePerson() {
  return {
    "@type": "Person",
    name: "Mario Hidalgo",
    sameAs: ["https://github.com/rgment-dev"],
  };
}

function baseSoftwareApp(site, lang = "en") {
  return {
    "@type": "SoftwareApplication",
    name: site.name,
    url: lang === "es" ? `${site.domain}/es/` : `${site.domain}/`,
    featureList: ["Offline-first workspace", "Local Markdown storage"],
    keywords: "notes, tasks, markdown, local-first",
    softwareRequirements: "Windows 10/11, macOS 13+, Linux",
    releaseNotes: `${site.domain}/changelog/`,
    screenshot: [
      {
        "@type": "ImageObject",
        contentUrl: `${site.domain}/shot.webp`,
        width: 1280,
        height: 720,
      },
    ],
  };
}

function buildHtml({
  site = TISTY,
  route = "/",
  lang = "en",
  locale = lang === "es" ? "es_ES" : "en_US",
  title = "Tisty — local notes, tasks and diagrams in plain Markdown",
  description = "Tisty keeps your notes, tasks and Markdown diagrams local on your own computer with full ownership and zero cloud lock-in.",
  robots = FULL_ROBOTS,
  canonical = `${site.domain}${route}`,
  ogUrl = canonical,
  ogImage = `${site.domain}/og/page-card.png`,
  ogWidth = 1200,
  ogHeight = 630,
  graph = [baseWebsite(site), basePerson(), baseSoftwareApp(site, lang)],
  extraHead = "",
  body = '<h1>Main heading</h1><img src="/shot.webp" alt="Preview" width="800" height="450">',
  includeLlmsDiscovery = true,
  includeMarkdownAlternate = true,
  includeTouchIcon = true,
  includeHreflang = true,
  rawJsonLd = null,
} = {}) {
  const is404 = route === "/404.html";
  const ldScript =
    rawJsonLd ??
    `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": graph })}</script>`;
  const hreflangLinks =
    includeHreflang && !is404 && !robots.includes("noindex")
      ? `<link rel="alternate" hreflang="en" href="${site.domain}/"><link rel="alternate" hreflang="es" href="${site.domain}/es/">`
      : "";
  const mdAlternateLink =
    includeMarkdownAlternate && !is404 && !robots.includes("noindex")
      ? `<link rel="alternate" type="text/markdown" href="${site.domain}${route === "/" ? "/index.md" : `${route}index.md`}">`
      : "";

  return [
    "<!doctype html>",
    `<html lang="${lang}">`,
    "<head>",
    `<title>${title}</title>`,
    `<meta name="description" content="${description}">`,
    `<meta name="robots" content="${robots}">`,
    canonical ? `<link rel="canonical" href="${canonical}">` : "",
    hreflangLinks,
    includeTouchIcon ? '<link rel="apple-touch-icon" href="/apple-touch-icon.png">' : "",
    includeLlmsDiscovery
      ? '<link rel="alternate" type="text/plain" href="/llms.txt"><link rel="alternate" type="text/plain" href="/es/llms.txt">'
      : "",
    mdAlternateLink,
    `<meta property="og:title" content="${title}">`,
    `<meta property="og:description" content="${description}">`,
    ogUrl ? `<meta property="og:url" content="${ogUrl}">` : "",
    `<meta property="og:image" content="${ogImage}">`,
    `<meta property="og:image:alt" content="Card alt text">`,
    `<meta property="og:image:width" content="${ogWidth}">`,
    `<meta property="og:image:height" content="${ogHeight}">`,
    `<meta property="og:locale" content="${locale}">`,
    '<meta name="twitter:card" content="summary_large_image">',
    '<meta name="twitter:creator" content="@rgdevment">',
    extraHead,
    ldScript,
    "</head>",
    `<body><main>${body}</main></body>`,
    "</html>",
  ]
    .filter(Boolean)
    .join("\n");
}

function makePageContext(
  site,
  routeHtmlEntries,
  fileList = ["/shot.webp", "/og/page-card.png", "/apple-touch-icon.png", "/llms.txt", "/es/llms.txt"],
) {
  const htmlByRoute = new Map(routeHtmlEntries);
  const fileSet = new Set(fileList);
  for (const [, html] of htmlByRoute) {
    const mdMatch = html.match(/<link rel="alternate" type="text\/markdown" href="([^"]+)"/i);
    if (mdMatch && mdMatch[1].startsWith(`${site.domain}/`)) {
      fileSet.add(mdMatch[1].slice(site.domain.length));
    }
  }
  const builtSites = new Map([
    [site.domain, { site, htmlByRoute, fileSet, redirectSources: new Set(["/old-page/"]) }],
  ]);
  const pointedAt = new Set();
  for (const [route, html] of htmlByRoute) {
    const can = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
    if (can && can !== `${site.domain}${route}`) pointedAt.add(can);
  }
  return {
    builtSites,
    htmlByRoute,
    fileSet,
    pointedAt,
    titlesSeen: new Map(),
    descriptionsSeen: new Map(),
  };
}

function validHeaders() {
  return [
    "/*",
    "  Strict-Transport-Security: max-age=31536000; includeSubDomains; preload",
    "/",
    '  Link: </llms.txt>; rel="alternate"; type="text/plain"',
    "  Vary: Accept",
    "/*/",
    '  Link: </llms.txt>; rel="alternate"; type="text/plain"',
    "  Vary: Accept",
    "/llms.txt",
    "  Content-Type: text/plain; charset=utf-8",
    "/es/llms.txt",
    "  Content-Type: text/plain; charset=utf-8",
    "/404",
    "  X-Robots-Tag: noindex",
    "/404.html",
    "  X-Robots-Tag: noindex",
    "/changelog.xml",
    "  Content-Type: application/rss+xml; charset=utf-8",
    "/news.xml",
    "  Content-Type: application/rss+xml; charset=utf-8",
    "/es/noticias.xml",
    "  Content-Type: application/rss+xml; charset=utf-8",
    "/.well-known/security.txt",
    "  Content-Type: text/plain; charset=utf-8",
    "/*.md",
    "  Content-Type: text/markdown; charset=utf-8",
    "  X-Robots-Tag: noindex",
  ].join("\n");
}

function validRoutesJson() {
  return JSON.stringify({
    version: 1,
    include: ["/*"],
    exclude: ["/_astro/*", "/pagefind/*"],
  });
}

function validMarkdownFile(title, body) {
  return `---\ntitle: ${JSON.stringify(title)}\n---\n\n# ${title}\n\n${body}\n`;
}

function validRobots(allowDocsAssets = true) {
  const bots = ["*", "OAI-SearchBot", "ChatGPT-User", "Claude-SearchBot", "PerplexityBot", "Applebot"];
  return bots
    .map((bot) => [`User-agent: ${bot}`, "Allow: /", ...(allowDocsAssets ? ["Disallow: /pagefind/"] : [])].join("\n"))
    .join("\n\n");
}

function validSitemap(site = TISTY, { includeVideo = site.name === "tisty" } = {}) {
  const videoNs = includeVideo ? ' xmlns:video="http://www.google.com/schemas/sitemap-video/1.1"' : "";
  const videoBlock = includeVideo
    ? [
        "    <video:video>",
        `      <video:thumbnail_loc>${site.domain}/shot.webp</video:thumbnail_loc>`,
        "      <video:title>Demo clip</video:title>",
        "      <video:description>Short walkthrough</video:description>",
        `      <video:content_loc>${site.domain}/clip.mp4</video:content_loc>`,
        "      <video:duration>17</video:duration>",
        "      <video:publication_date>2026-12-06</video:publication_date>",
        "    </video:video>",
      ].join("\n")
    : "";

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"${videoNs}>`,
    "  <url>",
    `    <loc>${site.domain}/</loc>`,
    "    <lastmod>2026-12-06</lastmod>",
    "    <priority>1.0</priority>",
    "    <image:image>",
    `      <image:loc>${site.domain}/shot.webp</image:loc>`,
    "      <image:caption>Workspace overview</image:caption>",
    "      <image:title>Home screenshot</image:title>",
    "    </image:image>",
    videoBlock,
    "  </url>",
    "  <url>",
    `    <loc>${site.domain}/es/</loc>`,
    "    <lastmod>2026-12-06</lastmod>",
    "    <priority>1.0</priority>",
    "  </url>",
    "</urlset>",
  ]
    .filter(Boolean)
    .join("\n");
}

describe("verify-seo: sitemap & _headers & robots & llms checks", () => {
  const baseFileSet = new Set(["/shot.webp", "/clip.mp4"]);
  const baseHtmlByRoute = new Map([
    ["/", ""],
    ["/es/", ""],
  ]);

  it("accepts a valid sitemap with lastmod, XSD order, and existing assets", () => {
    const failures = checkSitemap(TISTY, validSitemap(TISTY), {
      fileSet: baseFileSet,
      htmlByRoute: baseHtmlByRoute,
      redirectsText: "/old/ / 301\n",
    });
    assert.deepEqual(failures, []);
  });

  it("fails when a sitemap <url> misses <lastmod> or has an invalid calendar date", () => {
    const noLastmod = validSitemap(TISTY).replace("    <lastmod>2026-12-06</lastmod>\n", "");
    const failuresMissing = checkSitemap(TISTY, noLastmod, { fileSet: baseFileSet, htmlByRoute: baseHtmlByRoute });
    assert.ok(failuresMissing.some((f) => /missing valid YYYY-MM-DD <lastmod>/.test(f)));

    const badDate = validSitemap(TISTY).replace("<lastmod>2026-12-06</lastmod>", "<lastmod>2026-02-30</lastmod>");
    const failuresBadDate = checkSitemap(TISTY, badDate, { fileSet: baseFileSet, htmlByRoute: baseHtmlByRoute });
    assert.ok(failuresBadDate.some((f) => /missing valid YYYY-MM-DD <lastmod>/.test(f)));
  });

  it("fails on sitemap XSD element order violations in <image:image>, <video:video>, and <url>", () => {
    const badImageOrder = validSitemap(TISTY).replace(
      "      <image:caption>Workspace overview</image:caption>\n      <image:title>Home screenshot</image:title>",
      "      <image:title>Home screenshot</image:title>\n      <image:caption>Workspace overview</image:caption>",
    );
    const imgFailures = checkSitemap(TISTY, badImageOrder, { fileSet: baseFileSet, htmlByRoute: baseHtmlByRoute });
    assert.ok(imgFailures.some((f) => /<image:image> XSD order violation/.test(f)));

    const badVideoOrder = validSitemap(TISTY).replace(
      "      <video:title>Demo clip</video:title>\n      <video:description>Short walkthrough</video:description>",
      "      <video:description>Short walkthrough</video:description>\n      <video:title>Demo clip</video:title>",
    );
    const vidFailures = checkSitemap(TISTY, badVideoOrder, { fileSet: baseFileSet, htmlByRoute: baseHtmlByRoute });
    assert.ok(vidFailures.some((f) => /<video:video> XSD order violation/.test(f)));

    const badUrlOrder = validSitemap(TISTY).replace(
      "    <lastmod>2026-12-06</lastmod>\n    <priority>1.0</priority>",
      "    <priority>1.0</priority>\n    <lastmod>2026-12-06</lastmod>",
    );
    const urlFailures = checkSitemap(TISTY, badUrlOrder, { fileSet: baseFileSet, htmlByRoute: baseHtmlByRoute });
    assert.ok(urlFailures.some((f) => /<url> XSD order violation/.test(f)));
  });

  it("fails when sitemap media assets are missing, routes lack HTML without _redirects, video metadata is invalid, or URLs collide with _redirects", () => {
    const missingAsset = checkSitemap(TISTY, validSitemap(TISTY), {
      fileSet: new Set(["/shot.webp"]),
      htmlByRoute: baseHtmlByRoute,
    });
    assert.ok(missingAsset.some((f) => /media URL missing from build: \/clip\.mp4/.test(f)));

    const unbuiltRoute = checkSitemap(TISTY, validSitemap(TISTY), {
      fileSet: baseFileSet,
      htmlByRoute: new Map([["/", ""]]),
    });
    assert.ok(unbuiltRoute.some((f) => /does not match a built HTML route: \/es\//.test(f)));

    const tistyNoVideo = checkSitemap(TISTY, validSitemap(TISTY, { includeVideo: false }), {
      fileSet: baseFileSet,
      htmlByRoute: baseHtmlByRoute,
    });
    assert.ok(tistyNoVideo.some((f) => /missing <video:video> entry/.test(f)));

    const badVideoMeta = validSitemap(TISTY)
      .replace("<video:duration>17</video:duration>", "<video:duration>0</video:duration>")
      .replace("<video:publication_date>2026-12-06</video:publication_date>", "<video:publication_date>2026-12-06garbage</video:publication_date>");
    const badVideoFailures = checkSitemap(TISTY, badVideoMeta, { fileSet: baseFileSet, htmlByRoute: baseHtmlByRoute });
    assert.ok(badVideoFailures.some((f) => /invalid <video:duration>: 0/.test(f)));
    assert.ok(badVideoFailures.some((f) => /invalid <video:publication_date>: 2026-12-06garbage/.test(f)));

    const redirected = checkSitemap(TISTY, validSitemap(TISTY), {
      fileSet: baseFileSet,
      htmlByRoute: baseHtmlByRoute,
      redirectsText: "/es/ / 301\n/tmp/ / 302\n",
      baseSitemapXml: validSitemap(TISTY).replace("</urlset>", `  <url><loc>${TISTY.domain}/removed/</loc><lastmod>2026-12-06</lastmod></url>\n</urlset>`),
    });
    assert.ok(redirected.some((f) => /temporary 302 redirect/.test(f)));
    assert.ok(redirected.some((f) => /also redirected in _redirects: \/es\//.test(f)));
    assert.ok(redirected.some((f) => /sitemap lost \/removed\//.test(f)));
  });

  it("fails when _headers is missing, drops llms.txt Link discovery, or noindexes llms.txt", () => {
    assert.deepEqual(checkHeaders(TISTY, validHeaders()), []);
    assert.ok(checkHeaders(TISTY, null).some((f) => /missing _headers/.test(f)));

    const withoutLink = validHeaders().replace('  Link: </llms.txt>; rel="alternate"; type="text/plain"', "  X-Other: 1");
    assert.ok(checkHeaders(TISTY, withoutLink).some((f) => /must send Link: <\/llms\.txt>/.test(f)));

    const noindexLlms = validHeaders()
      .replace("/llms.txt\n  Content-Type: text/plain; charset=utf-8", "/llms.txt\n  X-Robots-Tag: noindex")
      .replace("/es/llms.txt\n  Content-Type: text/plain; charset=utf-8", "/es/llms.txt\n  X-Robots-Tag: noindex");
    const noindexFailures = checkHeaders(TISTY, noindexLlms);
    assert.ok(noindexFailures.some((f) => /\/llms\.txt must not send X-Robots-Tag: noindex/.test(f)));
    assert.ok(noindexFailures.some((f) => /\/es\/llms\.txt must not send X-Robots-Tag: noindex/.test(f)));
    assert.ok(noindexFailures.some((f) => /_headers \/es\/llms\.txt must send Content-Type/.test(f)));

    const missingMdContentType = validHeaders().replace(
      "/*.md\n  Content-Type: text/markdown; charset=utf-8",
      "/*.md\n  Content-Type: text/plain; charset=utf-8",
    );
    assert.ok(
      checkHeaders(TISTY, missingMdContentType).some((f) => /_headers \/\*\.md must send Content-Type: text\/markdown/.test(f)),
    );

    const missingMdNoindex = validHeaders().replace("/*.md\n  Content-Type: text/markdown; charset=utf-8\n  X-Robots-Tag: noindex", "/*.md\n  Content-Type: text/markdown; charset=utf-8");
    assert.ok(
      checkHeaders(TISTY, missingMdNoindex).some((f) => /_headers \/\*\.md must send X-Robots-Tag: noindex/.test(f)),
    );

    const missingVary = validHeaders().replaceAll("  Vary: Accept\n", "");
    const varyFailures = checkHeaders(TISTY, missingVary);
    assert.ok(varyFailures.some((f) => /_headers \/ must send Vary: Accept/.test(f)));
    assert.ok(varyFailures.some((f) => /_headers \/\*\/ must send Vary: Accept/.test(f)));
  });

  it("validates _routes.json structure, wildcard syntax, HTML route exclusions, and Cloudflare 100-rule limit", () => {
    assert.deepEqual(checkRoutesJson(TISTY, validRoutesJson()), []);
    assert.ok(checkRoutesJson(TISTY, null).some((f) => /missing _routes\.json/.test(f)));
    assert.ok(checkRoutesJson(TISTY, "{bad-json").some((f) => /invalid _routes\.json/.test(f)));
    assert.ok(
      checkRoutesJson(TISTY, JSON.stringify({ version: 2, include: ["/*"], exclude: ["/_astro/*"] })).some((f) =>
        /must declare version: 1/.test(f),
      ),
    );
    assert.ok(
      checkRoutesJson(TISTY, JSON.stringify({ version: 1, include: ["/docs/*"], exclude: ["/_astro/*"] })).some((f) =>
        /must include "\/\*"/.test(f),
      ),
    );
    assert.ok(
      checkRoutesJson(TISTY, JSON.stringify({ version: 1, include: ["/*"], exclude: ["/pagefind/*"] })).some((f) =>
        /must exclude "\/_astro\/\*"/.test(f),
      ),
    );
    const badWildcard = JSON.stringify({
      version: 1,
      include: ["/*"],
      exclude: ["/_astro/*", "/docs/*/guide", "no-leading-slash"],
    });
    const wildcardFailures = checkRoutesJson(TISTY, badWildcard);
    assert.ok(wildcardFailures.some((f) => /rule "\/docs\/\*\/guide" may only use a single trailing "\*" wildcard/.test(f)));
    assert.ok(wildcardFailures.some((f) => /invalid rule "no-leading-slash"/.test(f)));

    const blockedHtmlRoutes = new Map([
      ["/docs/guide/", '<meta name="robots" content="index, follow">'],
      ["/es/privacidad/", '<meta name="robots" content="noindex, follow">'],
    ]);
    const blockingExclude = JSON.stringify({
      version: 1,
      include: ["/*"],
      exclude: ["/_astro/*", "/docs/*", "/es/privacidad/*"],
    });
    const excludeFailures = checkRoutesJson(TISTY, blockingExclude, blockedHtmlRoutes);
    assert.ok(
      excludeFailures.some((f) => /_routes\.json exclude rule "\/docs\/\*" accidentally blocks HTML route \/docs\/guide\//.test(f)),
    );
    assert.ok(!excludeFailures.some((f) => /\/es\/privacidad\//.test(f)));

    const tooMany = {
      version: 1,
      include: ["/*"],
      exclude: ["/_astro/*", ...Array.from({ length: 100 }, (_, i) => `/r-${i}/*`)],
    };
    assert.ok(checkRoutesJson(TISTY, JSON.stringify(tooMany)).some((f) => /exceeds Cloudflare's 100-rule limit/.test(f)));
  });

  it("validates alternate text/markdown links, emitted index.md files, noindex isolation, and raw HTML leaks", () => {
    const mdTmp = fs.mkdtempSync(path.join(os.tmpdir(), "verify-md-pages-"));
    try {
      fs.mkdirSync(path.join(mdTmp, "missing-md"), { recursive: true });
      fs.mkdirSync(path.join(mdTmp, "es", "privacidad"), { recursive: true });
      fs.mkdirSync(path.join(mdTmp, "leaked-script"), { recursive: true });

      const cleanHome = buildHtml({ site: TISTY, route: "/" });
      fs.writeFileSync(
        path.join(mdTmp, "index.md"),
        validMarkdownFile(
          "Tisty home",
          "Keep your notes, tasks, and Markdown diagrams local on your own computer with full ownership.",
        ),
      );
      assert.deepEqual(
        checkMarkdownPages(TISTY, mdTmp, new Map([["/", cleanHome]]), new Set(["/index.md"])),
        [],
      );

      const noAltHome = buildHtml({ site: TISTY, route: "/", includeMarkdownAlternate: false });
      const missingMdHtml = buildHtml({ site: TISTY, route: "/missing-md/" });
      const badNoindexHtml = buildHtml({
        site: TISTY,
        route: "/es/privacidad/",
        lang: "es",
        robots: "noindex, follow",
        canonical: `${TISTY.domain}/privacy/`,
        extraHead: `<link rel="alternate" type="text/markdown" href="${TISTY.domain}/es/privacidad/index.md">`,
      });
      const leakedScriptHtml = buildHtml({ site: TISTY, route: "/leaked-script/" });

      fs.writeFileSync(path.join(mdTmp, "es", "privacidad", "index.md"), validMarkdownFile("Privacidad", "x".repeat(90)));
      fs.writeFileSync(
        path.join(mdTmp, "leaked-script", "index.md"),
        validMarkdownFile("Script leak", `${"x".repeat(90)} <script>alert(1)</script>`),
      );

      const failures = checkMarkdownPages(
        TISTY,
        mdTmp,
        new Map([
          ["/", noAltHome],
          ["/missing-md/", missingMdHtml],
          ["/es/privacidad/", badNoindexHtml],
          ["/leaked-script/", leakedScriptHtml],
        ]),
        new Set(["/index.md", "/es/privacidad/index.md", "/leaked-script/index.md"]),
      );

      assert.ok(failures.some((f) => /\/: missing or mismatched <link rel="alternate" type="text\/markdown"/.test(f)));
      assert.ok(failures.some((f) => /\/missing-md\/: missing generated Markdown file \/missing-md\/index\.md/.test(f)));
      assert.ok(failures.some((f) => /\/es\/privacidad\/: noindex page must not emit alternate text\/markdown link/.test(f)));
      assert.ok(failures.some((f) => /\/es\/privacidad\/: noindex page must not emit \/es\/privacidad\/index\.md/.test(f)));
      assert.ok(failures.some((f) => /\/leaked-script\/index\.md: leaked raw HTML <script>\/<style>\/<svg> tag/.test(f)));
    } finally {
      fs.rmSync(mdTmp, { recursive: true, force: true });
    }
  });

  it("detects broken URLs, redirected URLs, bare list URLs, missing files, and size budget overflow in llms*.txt", () => {
    const builtSites = new Map([
      [
        TISTY.domain,
        {
          site: TISTY,
          htmlByRoute: new Map([
            ["/", ""],
            ["/es/", ""],
            ["/pricing/", ""],
            ["/privacy/", ""],
          ]),
          fileSet: new Set(["/llms.txt", "/es/llms.txt", "/llms-full.txt"]),
          redirectSources: new Set(["/legacy/"]),
        },
      ],
    ]);

    const goodLlms = new Map([
      [
        "llms.txt",
        `# Tisty\n- Requires Windows 10+\n- [Home](${TISTY.domain}/)\n- [Spanish](${TISTY.domain}/es/llms.txt)\n`,
      ],
      [
        "es/llms.txt",
        `# Tisty\n- Requiere Windows 10+\n- [Inicio](${TISTY.domain}/es/)\n- [English](${TISTY.domain}/llms.txt)\n`,
      ],
      [
        "llms-full.txt",
        `# Tisty Full\nSource: ${TISTY.domain}/pricing/\nSource: ${TISTY.domain}/privacy/\n`,
      ],
    ]);
    assert.deepEqual(checkLlmsFiles(TISTY, goodLlms, builtSites), []);

    const brokenMap = new Map(goodLlms);
    brokenMap.set(
      "llms.txt",
      `# Tisty\n- Requires Windows 10+\n- [Missing](${TISTY.domain}/does-not-exist/)\n- [Old](${TISTY.domain}/legacy/)\n- Bare: ${TISTY.domain}/\n- [Spanish](${TISTY.domain}/es/llms.txt)\n`,
    );
    const brokenFailures = checkLlmsFiles(TISTY, brokenMap, builtSites);
    assert.ok(brokenFailures.some((f) => /broken URL https:\/\/www\.tisty\.app\/does-not-exist\//.test(f)));
    assert.ok(brokenFailures.some((f) => /goes through a redirect/.test(f)));
    assert.ok(brokenFailures.some((f) => /bare URL in list item/.test(f)));

    const oversizedMap = new Map(goodLlms);
    oversizedMap.set("llms.txt", goodLlms.get("llms.txt") + "x".repeat(11500));
    oversizedMap.set("es/llms.txt", goodLlms.get("es/llms.txt") + "x".repeat(11500));
    const sizeFailures = checkLlmsFiles(TISTY, oversizedMap, builtSites);
    assert.ok(sizeFailures.some((f) => /llms\.txt too large/.test(f)));
    assert.ok(sizeFailures.some((f) => /es\/llms\.txt too large/.test(f)));

    const insecureAndMissing = new Map([
      ["llms.txt", `# Tisty\n- Requires Windows 10+\n- [Insecure](http://www.tisty.app/)\n`],
      ["es/llms.txt", `# Tisty\n- Requiere Windows 10+\n- [Inicio](${TISTY.domain}/es/)\n`],
      ["llms-full.txt", `# Tisty Full ${TISTY.domain}\n`],
    ]);
    const miscLlmsFailures = checkLlmsFiles(TISTY, insecureAndMissing, builtSites);
    assert.ok(miscLlmsFailures.some((f) => /insecure own-domain link http:\/\/www\.tisty\.app/.test(f)));
    assert.ok(miscLlmsFailures.some((f) => /llms\.txt missing link to .*\/es\/llms\.txt/.test(f)));
    assert.ok(miscLlmsFailures.some((f) => /es\/llms\.txt missing link to .*\/llms\.txt/.test(f)));
    assert.ok(miscLlmsFailures.some((f) => /llms-full\.txt missing pricing section/.test(f)));
    assert.ok(miscLlmsFailures.some((f) => /llms-full\.txt missing privacy section/.test(f)));

    const missingEs = new Map(goodLlms);
    missingEs.delete("es/llms.txt");
    assert.ok(checkLlmsFiles(TISTY, missingEs, builtSites).some((f) => /missing es\/llms\.txt/.test(f)));
  });

  it("validates robots.txt AI search bots and pagefind rule", () => {
    assert.deepEqual(checkRobots(TISTY, validRobots(true)), []);
    assert.deepEqual(checkRobots(RGMENT, validRobots(false)), []);

    const missingBot = validRobots(true).replace(/User-agent: PerplexityBot[\s\S]*?\n\n/, "");
    assert.ok(checkRobots(TISTY, missingBot).some((f) => /missing explicit User-agent: PerplexityBot/.test(f)));

    assert.ok(checkRobots(TISTY, validRobots(false)).some((f) => /must include Disallow: \/pagefind\//.test(f)));
    assert.ok(checkRobots(RGMENT, validRobots(true)).some((f) => /must not include Disallow: \/pagefind\//.test(f)));
  });
});

describe("verify-seo: HTML locale, robots, mirrors, meta, JSON-LD, and image regressions", () => {
  it("accepts a clean indexable home page", () => {
    const html = buildHtml();
    const ctx = makePageContext(TISTY, [
      ["/", html],
      ["/es/", ""],
    ]);
    const { failures } = checkPageHtml(TISTY, "/", html, ctx);
    assert.deepEqual(failures, []);
  });

  it("rejects og:locale es_CL/es_LA and html[lang] <-> og:locale mismatches", () => {
    const esCl = buildHtml({ route: "/es/", lang: "es", locale: "es_CL" });
    const ctxCl = makePageContext(TISTY, [["/es/", esCl]]);
    const failCl = checkPageHtml(TISTY, "/es/", esCl, ctxCl).failures;
    assert.ok(failCl.some((f) => /es_LA\/es_CL/.test(f)));
    assert.ok(failCl.some((f) => /conflicts with og:locale="es_CL"/.test(f)));

    const esLa = buildHtml({ route: "/es/", lang: "es", locale: "es_LA" });
    assert.ok(checkPageHtml(TISTY, "/es/", esLa, makePageContext(TISTY, [["/es/", esLa]])).failures.some((f) => /es_LA\/es_CL/.test(f)));

    const mismatch = buildHtml({ route: "/", lang: "en", locale: "es_ES" });
    const ctxMis = makePageContext(TISTY, [["/", mismatch]]);
    assert.ok(checkPageHtml(TISTY, "/", mismatch, ctxMis).failures.some((f) => /conflicts with og:locale="es_ES"/.test(f)));

    const wrongRouteLang = buildHtml({ route: "/es/", lang: "en", locale: "en_US" });
    const ctxLang = makePageContext(TISTY, [["/es/", wrongRouteLang]]);
    assert.ok(checkPageHtml(TISTY, "/es/", wrongRouteLang, ctxLang).failures.some((f) => /does not match route language "es"/.test(f)));
  });

  it("rejects indexable pages missing max-image-preview:large, broken mirror canonicals, and bad 404 directives", () => {
    const weakRobots = buildHtml({ robots: "index, follow" });
    const ctxWeak = makePageContext(TISTY, [["/", weakRobots]]);
    assert.ok(checkPageHtml(TISTY, "/", weakRobots, ctxWeak).failures.some((f) => /missing full robots directives/.test(f)));

    const enPrivacy = buildHtml({ route: "/privacy/", graph: [baseWebsite(TISTY), basePerson()] });
    const esOther = buildHtml({ route: "/es/otro/", lang: "es", graph: [baseWebsite(TISTY), basePerson()] });
    const goodMirror = buildHtml({
      route: "/es/privacidad/",
      lang: "es",
      locale: "es_ES",
      robots: "noindex, follow",
      canonical: `${TISTY.domain}/privacy/`,
      graph: [baseWebsite(TISTY), basePerson()],
    });
    const ctxGoodMirror = makePageContext(TISTY, [
      ["/privacy/", enPrivacy],
      ["/es/otro/", esOther],
      ["/es/privacidad/", goodMirror],
    ]);
    assert.deepEqual(checkPageHtml(TISTY, "/es/privacidad/", goodMirror, ctxGoodMirror).failures, []);

    const badMirrorRobots = buildHtml({
      route: "/es/privacidad/",
      lang: "es",
      locale: "es_ES",
      robots: FULL_ROBOTS,
      canonical: `${TISTY.domain}/privacy/`,
      graph: [baseWebsite(TISTY), basePerson()],
    });
    assert.ok(
      checkPageHtml(TISTY, "/es/privacidad/", badMirrorRobots, ctxGoodMirror).failures.some((f) =>
        /mirror page must send robots="noindex, follow"/.test(f),
      ),
    );

    const selfNoindex = buildHtml({
      route: "/es/privacidad/",
      lang: "es",
      locale: "es_ES",
      robots: "noindex, follow",
      canonical: `${TISTY.domain}/es/privacidad/`,
      graph: [baseWebsite(TISTY), basePerson()],
    });
    assert.ok(
      checkPageHtml(TISTY, "/es/privacidad/", selfNoindex, ctxGoodMirror).failures.some((f) =>
        /noindex page must have a non-self canonical/.test(f),
      ),
    );

    const esToEsMirror = buildHtml({
      route: "/es/privacidad/",
      lang: "es",
      locale: "es_ES",
      robots: "noindex, follow",
      canonical: `${TISTY.domain}/es/otro/`,
      graph: [baseWebsite(TISTY), basePerson()],
    });
    assert.ok(
      checkPageHtml(TISTY, "/es/privacidad/", esToEsMirror, ctxGoodMirror).failures.some((f) =>
        /Spanish mirror canonical .* must point to English original/.test(f),
      ),
    );

    const unbuiltCanonicalMirror = buildHtml({
      route: "/es/privacidad/",
      lang: "es",
      locale: "es_ES",
      robots: "noindex, follow",
      canonical: `${TISTY.domain}/missing-en/`,
      graph: [baseWebsite(TISTY), basePerson()],
    });
    assert.ok(
      checkPageHtml(TISTY, "/es/privacidad/", unbuiltCanonicalMirror, ctxGoodMirror).failures.some((f) =>
        /mirror canonical .* does not match a built HTML route/.test(f),
      ),
    );

    const offDomainMirror = buildHtml({
      route: "/es/privacidad/",
      lang: "es",
      locale: "es_ES",
      robots: "noindex, follow",
      canonical: "https://example.com/privacy/",
      graph: [baseWebsite(TISTY), basePerson()],
    });
    assert.ok(
      checkPageHtml(TISTY, "/es/privacidad/", offDomainMirror, ctxGoodMirror).failures.some((f) =>
        /mirror canonical .* must stay on/.test(f),
      ),
    );

    const bad404 = buildHtml({
      route: "/404.html",
      robots: "index, follow",
      canonical: `${TISTY.domain}/404.html`,
      ogUrl: `${TISTY.domain}/404.html`,
      graph: [baseWebsite(TISTY), basePerson()],
    });
    const fail404 = checkPageHtml(TISTY, "/404.html", bad404, makePageContext(TISTY, [["/404.html", bad404]])).failures;
    assert.ok(fail404.some((f) => /404 page must send robots=noindex/.test(f)));
    assert.ok(fail404.some((f) => /404 page must not emit canonical/.test(f)));
    assert.ok(fail404.some((f) => /404 page must not emit og:url/.test(f)));
  });

  it("rejects out-of-range/missing/duplicate meta descriptions, short titles, and inconsistent doc title suffixes", () => {
    const longDesc = buildHtml({ description: "a".repeat(165) });
    assert.ok(
      checkPageHtml(TISTY, "/", longDesc, makePageContext(TISTY, [["/", longDesc]])).failures.some((f) =>
        /meta description too long/.test(f),
      ),
    );

    const missingDesc = buildHtml({ description: "" });
    assert.ok(
      checkPageHtml(TISTY, "/", missingDesc, makePageContext(TISTY, [["/", missingDesc]])).failures.some((f) =>
        /missing meta description/.test(f),
      ),
    );

    const dupPage = buildHtml({ route: "/about/", graph: [baseWebsite(TISTY), basePerson()] });
    const sharedCtx = makePageContext(TISTY, [
      ["/", buildHtml()],
      ["/about/", dupPage],
    ]);
    checkPageHtml(TISTY, "/", buildHtml(), sharedCtx);
    const dupFailures = checkPageHtml(TISTY, "/about/", dupPage, sharedCtx).failures;
    assert.ok(dupFailures.some((f) => /same title as \//.test(f)));
    assert.ok(dupFailures.some((f) => /same description as \//.test(f)));

    const docGraph = [
      baseWebsite(TISTY),
      basePerson(),
      {
        "@type": "TechArticle",
        wordCount: 420,
        articleSection: "Guides",
        datePublished: "2026-12-01",
        dateModified: "2026-12-06",
      },
    ];
    const shortDocDesc = buildHtml({
      route: "/docs/install/",
      title: "Install · Tisty documentation",
      description: "Short doc summary under 85 chars.",
      graph: docGraph,
    });
    assert.ok(
      checkPageHtml(TISTY, "/docs/install/", shortDocDesc, makePageContext(TISTY, [["/docs/install/", shortDocDesc]])).failures.some(
        (f) => /docs meta description too short/.test(f),
      ),
    );

    const badDocSuffix = buildHtml({
      route: "/docs/install/",
      title: "Install Tisty on Windows and macOS — Docs",
      graph: docGraph,
    });
    assert.ok(
      checkPageHtml(TISTY, "/docs/install/", badDocSuffix, makePageContext(TISTY, [["/docs/install/", badDocSuffix]])).failures.some(
        (f) => /doc title must end with " · Tisty documentation"/.test(f),
      ),
    );

    const badEsDocSuffix = buildHtml({
      route: "/es/ayuda/instalar/",
      lang: "es",
      title: "Instalar Tisty en Windows y macOS — Ayuda",
      graph: docGraph,
    });
    assert.ok(
      checkPageHtml(TISTY, "/es/ayuda/instalar/", badEsDocSuffix, makePageContext(TISTY, [["/es/ayuda/instalar/", badEsDocSuffix]])).failures.some(
        (f) => /Spanish doc title must end with " · Documentación de Tisty"/.test(f),
      ),
    );

    const badDocsIndex = buildHtml({ route: "/docs/", title: "Guides and reference for Tisty desktop app", graph: docGraph });
    assert.ok(
      checkPageHtml(TISTY, "/docs/", badDocsIndex, makePageContext(TISTY, [["/docs/", badDocsIndex]])).failures.some((f) =>
        /docs index title must start with "Tisty documentation"/.test(f),
      ),
    );

    const shortTitle = buildHtml({ title: "Too short" });
    assert.ok(
      checkPageHtml(TISTY, "/", shortTitle, makePageContext(TISTY, [["/", shortTitle]])).failures.some((f) =>
        /title too short/.test(f),
      ),
    );
  });

  it("rejects missing FAQPage on /docs/faq/ and /es/ayuda/preguntas-frecuentes/ and incomplete FAQPage metadata", () => {
    const docGraphNoFaq = [
      baseWebsite(TISTY),
      basePerson(),
      {
        "@type": "TechArticle",
        wordCount: 500,
        articleSection: "FAQ",
        datePublished: "2026-12-01",
        dateModified: "2026-12-06",
      },
    ];
    const missingFaq = buildHtml({
      route: "/docs/faq/",
      title: "FAQ · Tisty documentation",
      graph: docGraphNoFaq,
    });
    const failures = checkPageHtml(TISTY, "/docs/faq/", missingFaq, makePageContext(TISTY, [["/docs/faq/", missingFaq]])).failures;
    assert.ok(failures.some((f) => /FAQ doc page missing non-empty FAQPage JSON-LD/.test(f)));

    const missingFaqEs = buildHtml({
      route: "/es/ayuda/preguntas-frecuentes/",
      lang: "es",
      title: "Preguntas frecuentes · Documentación de Tisty",
      graph: docGraphNoFaq,
    });
    assert.ok(
      checkPageHtml(
        TISTY,
        "/es/ayuda/preguntas-frecuentes/",
        missingFaqEs,
        makePageContext(TISTY, [["/es/ayuda/preguntas-frecuentes/", missingFaqEs]]),
      ).failures.some((f) => /FAQ doc page missing non-empty FAQPage JSON-LD/.test(f)),
    );

    const badFaq = [
      ...docGraphNoFaq,
      { "@type": "FAQPage", mainEntity: [{ "@type": "Question", name: "Q?" }] },
    ];
    const faqMetaFailures = checkPageJsonLd(TISTY, "/docs/faq/", "", badFaq, { is404: false, fileSet: new Set() });
    assert.ok(faqMetaFailures.some((f) => /FAQPage missing inLanguage, isPartOf, or mainEntity/.test(f)));
  });

  it("rejects SoftwareApplication regressions and wrong WebSite.alternateName", () => {
    const incompleteApp = {
      "@type": "SoftwareApplication",
      name: "CoPanda",
      url: `${COPANDA.domain}/`,
      screenshot: `${COPANDA.domain}/shot.webp`,
    };
    const failures = checkPageJsonLd(
      COPANDA,
      "/",
      "",
      [{ "@type": "WebSite", url: `${COPANDA.domain}/`, name: "CoPanda", description: "Clipboard manager", alternateName: "WrongName" }, basePerson(), incompleteApp],
      { is404: false, fileSet: new Set(["/shot.webp"]) },
    );
    assert.ok(failures.some((f) => /alternateName is "WrongName", expected "CopyPaste"/.test(f)));
    assert.ok(failures.some((f) => /SoftwareApplication missing featureList/.test(f)));
    assert.ok(failures.some((f) => /missing keywords, softwareRequirements, or releaseNotes/.test(f)));
    assert.ok(failures.some((f) => /screenshot must be ImageObject/.test(f)));

    const badEsApp = {
      ...baseSoftwareApp(COPANDA, "en"),
      releaseNotes: `${COPANDA.domain}/es/novedades/`,
      screenshot: [{ "@type": "ImageObject", contentUrl: `${COPANDA.domain}/missing-shot.webp`, width: 1280, height: 720 }],
    };
    const esAppFailures = checkPageJsonLd(COPANDA, "/es/", "", [baseWebsite(COPANDA), basePerson(), badEsApp], {
      is404: false,
      fileSet: new Set(["/shot.webp"]),
    });
    assert.ok(esAppFailures.some((f) => /should end with \/es\//.test(f)));
    assert.ok(esAppFailures.some((f) => /should point to canonical \/changelog\//.test(f)));
    assert.ok(esAppFailures.some((f) => /screenshot contentUrl missing from build: \/missing-shot\.webp/.test(f)));

    const missingAppHome = checkPageJsonLd(TABEAR, "/", "", [baseWebsite(TABEAR), basePerson()], {
      is404: false,
      fileSet: new Set(),
    });
    assert.ok(missingAppHome.some((f) => /app home page missing SoftwareApplication/.test(f)));
  });

  it("rejects <video> without VideoObject, non-object/invalid VideoObject, missing/incomplete TechArticle, and malformed @graph JSON-LD", () => {
    const pageWithVideo = '<main><h1>Story</h1><video src="/clip.mp4"></video></main>';
    const noVideoObj = checkPageJsonLd(TISTY, "/news/demo/", pageWithVideo, [baseWebsite(TISTY), basePerson()], {
      is404: false,
      fileSet: new Set(),
    });
    assert.ok(noVideoObj.some((f) => /contains <video> without VideoObject/.test(f)));

    const badVideoObj = checkPageJsonLd(
      TISTY,
      "/news/demo/",
      pageWithVideo,
      [
        baseWebsite(TISTY),
        basePerson(),
        {
          "@type": "BlogPosting",
          dateModified: "2026-12-06",
          isPartOf: { "@id": `${TISTY.domain}/news/` },
          wordCount: 300,
          timeRequired: "PT2M",
          video: { "@type": "VideoObject", encodingFormat: "video/mp4", duration: "17s" },
        },
      ],
      { is404: false, fileSet: new Set() },
    );
    assert.ok(badVideoObj.some((f) => /VideoObject missing valid encodingFormat or ISO-8601 duration/.test(f)));

    const primitiveVideo = checkPageJsonLd(
      TISTY,
      "/news/demo/",
      pageWithVideo,
      [
        baseWebsite(TISTY),
        basePerson(),
        {
          "@type": "BlogPosting",
          dateModified: "2026-12-06",
          isPartOf: { "@id": `${TISTY.domain}/news/` },
          wordCount: 300,
          timeRequired: "PT2M",
          video: "https://www.tisty.app/clip.mp4",
        },
      ],
      { is404: false, fileSet: new Set() },
    );
    assert.ok(primitiveVideo.some((f) => /VideoObject missing valid encodingFormat or ISO-8601 duration/.test(f)));

    const docMissingTech = checkPageJsonLd(TISTY, "/docs/guide/", "", [baseWebsite(TISTY), basePerson()], {
      is404: false,
      fileSet: new Set(),
    });
    assert.ok(docMissingTech.some((f) => /doc page missing TechArticle/.test(f)));

    const docIncompleteTech = checkPageJsonLd(
      TISTY,
      "/docs/guide/",
      "",
      [baseWebsite(TISTY), basePerson(), { "@type": "TechArticle", wordCount: 0, datePublished: "2026-02-30" }],
      { is404: false, fileSet: new Set() },
    );
    assert.ok(docIncompleteTech.some((f) => /Doc TechArticle missing wordCount, articleSection, datePublished, or dateModified/.test(f)));

    const nestedCtxHtml = `<script type="application/ld+json">${JSON.stringify({
      "@context": "https://schema.org",
      "@graph": [{ "@context": "https://schema.org", "@type": "WebSite" }],
    })}</script>`;
    assert.ok(parseJsonLd(nestedCtxHtml).errors.some((e) => /still carries @context/.test(e)));

    const twoBlocks =
      '<script type="application/ld+json">{"@context":"https://schema.org","@graph":[]}</script>' +
      '<script type="application/ld+json">{"@type":"WebSite"}</script>';
    const twoBlockErrors = parseJsonLd(twoBlocks).errors;
    assert.ok(twoBlockErrors.some((e) => /expected 1 JSON-LD script block, found 2/.test(e)));
    assert.ok(twoBlockErrors.some((e) => /must use a single @graph array/.test(e)));
  });

  it("rejects <img> without width/height/alt, data-src/data-srcset, logo alt, missing llms/touch-icon discovery, and generic OG fallbacks", () => {
    const badImgHtml = buildHtml({
      route: "/docs/guide/",
      title: "Guide · Tisty documentation",
      ogImage: `${TISTY.domain}/tisty-social.png`,
      includeLlmsDiscovery: false,
      includeTouchIcon: false,
      graph: [
        baseWebsite(TISTY),
        basePerson(),
        {
          "@type": "TechArticle",
          wordCount: 320,
          articleSection: "Guides",
          datePublished: "2026-12-01",
          dateModified: "2026-12-06",
        },
      ],
      body: '<h1>Guide</h1><img src="/rgdevment.svg" alt="RGDevment" width="32" height="32"><img src="/shot.webp" data-src="/lazy.webp"><picture><source data-srcset="/shot.webp"></picture>',
    });
    const failures = checkPageHtml(TISTY, "/docs/guide/", badImgHtml, makePageContext(TISTY, [["/docs/guide/", badImgHtml]])).failures;
    assert.ok(failures.some((f) => /<img> without alt, width, height/.test(f)));
    assert.ok(failures.some((f) => /<img> uses JS-only data-src\/data-srcset/.test(f)));
    assert.ok(failures.some((f) => /Logo <img> must use empty alt=""/.test(f)));
    assert.ok(failures.some((f) => /<source> uses JS-only data-src\/data-srcset/.test(f)));
    assert.ok(failures.some((f) => /missing <link rel="apple-touch-icon"/.test(f)));
    assert.ok(failures.some((f) => /missing <link rel="alternate" type="text\/plain"> discovery/.test(f)));
    assert.ok(failures.some((f) => /falls back to generic/.test(f)));

    const genericNews = buildHtml({
      route: "/news/release-notes/",
      ogImage: `${TISTY.domain}/og/tisty-en.png`,
      graph: [baseWebsite(TISTY), basePerson()],
    });
    assert.ok(
      checkPageHtml(TISTY, "/news/release-notes/", genericNews, makePageContext(TISTY, [["/news/release-notes/", genericNews]])).failures.some(
        (f) => /news article falls back to generic/.test(f),
      ),
    );
  });
});

describe("verify-seo: end-to-end synthetic build directory (icons & OG image dimensions)", () => {
  let tmpRoot;

  before(async () => {
    tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), "verify-seo-e2e-"));
    const dist = path.join(tmpRoot, "dist-tabear");
    fs.mkdirSync(path.join(dist, ".well-known"), { recursive: true });
    fs.mkdirSync(path.join(dist, "es", "ayuda", "preguntas-frecuentes"), { recursive: true });
    fs.mkdirSync(path.join(dist, "docs", "faq"), { recursive: true });
    fs.mkdirSync(path.join(dist, "pricing"), { recursive: true });
    fs.mkdirSync(path.join(dist, "privacy"), { recursive: true });
    fs.mkdirSync(path.join(dist, "og"), { recursive: true });

    await sharp({ create: { width: 180, height: 180, channels: 4, background: { r: 250, g: 248, b: 244, alpha: 1 } } })
      .png()
      .toFile(path.join(dist, "apple-touch-icon.png"));
    await sharp({ create: { width: 1200, height: 630, channels: 4, background: { r: 20, g: 20, b: 20, alpha: 1 } } })
      .png()
      .toFile(path.join(dist, "og", "page-card.png"));
    await sharp({ create: { width: 800, height: 450, channels: 4, background: { r: 30, g: 30, b: 30, alpha: 1 } } })
      .webp()
      .toFile(path.join(dist, "shot.webp"));

    fs.writeFileSync(path.join(dist, "_headers"), validHeaders());
    fs.writeFileSync(path.join(dist, "_routes.json"), validRoutesJson());
    fs.writeFileSync(path.join(dist, "robots.txt"), validRobots(true));
    fs.writeFileSync(
      path.join(dist, ".well-known", "security.txt"),
      "Contact: mailto:security@rgment.dev\nExpires: 2027-12-31T23:59:59.000Z\n",
    );
    fs.writeFileSync(
      path.join(dist, "site.webmanifest"),
      JSON.stringify({
        name: "tabear",
        theme_color: "#faf8f4",
        icons: [
          { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
        ],
      }),
    );

    const faqGraphEn = [
      baseWebsite(TABEAR),
      basePerson(),
      {
        "@type": "TechArticle",
        wordCount: 300,
        articleSection: "FAQ",
        datePublished: "2026-12-01",
        dateModified: "2026-12-06",
      },
      {
        "@type": "FAQPage",
        inLanguage: "en",
        isPartOf: { "@id": `${TABEAR.domain}/#website` },
        mainEntity: [{ "@type": "Question", name: "Does it work offline?", acceptedAnswer: { "@type": "Answer", text: "Yes." } }],
      },
    ];
    const faqGraphEs = [
      baseWebsite(TABEAR),
      basePerson(),
      {
        "@type": "TechArticle",
        wordCount: 300,
        articleSection: "Preguntas frecuentes",
        datePublished: "2026-12-01",
        dateModified: "2026-12-06",
      },
      {
        "@type": "FAQPage",
        inLanguage: "es",
        isPartOf: { "@id": `${TABEAR.domain}/#website` },
        mainEntity: [{ "@type": "Question", name: "¿Funciona sin conexión?", acceptedAnswer: { "@type": "Answer", text: "Sí." } }],
      },
    ];

    fs.writeFileSync(
      path.join(dist, "index.html"),
      buildHtml({
        site: TABEAR,
        route: "/",
        title: "TaBear — choose the right browser for every link",
        description: "Open every link in the right browser and profile on Windows, macOS and Linux with fast local rules.",
        graph: [baseWebsite(TABEAR), basePerson(), baseSoftwareApp(TABEAR, "en")],
      }),
    );
    fs.writeFileSync(
      path.join(dist, "es", "index.html"),
      buildHtml({
        site: TABEAR,
        route: "/es/",
        lang: "es",
        title: "TaBear — elige el navegador correcto para cada enlace",
        description: "Abre cada enlace en el navegador y perfil correcto en Windows, macOS y Linux con reglas locales rápidas.",
        graph: [baseWebsite(TABEAR), basePerson(), baseSoftwareApp(TABEAR, "es")],
      }),
    );
    fs.writeFileSync(
      path.join(dist, "docs", "faq", "index.html"),
      buildHtml({
        site: TABEAR,
        route: "/docs/faq/",
        title: "FAQ · TaBear documentation",
        description: "Answers to common questions about browser profiles, routing rules, installation and privacy in TaBear.",
        graph: faqGraphEn,
      }),
    );
    fs.writeFileSync(
      path.join(dist, "es", "ayuda", "preguntas-frecuentes", "index.html"),
      buildHtml({
        site: TABEAR,
        route: "/es/ayuda/preguntas-frecuentes/",
        lang: "es",
        title: "Preguntas frecuentes · Documentación de TaBear",
        description: "Respuestas a preguntas frecuentes sobre perfiles de navegador, reglas de enrutamiento e instalación de TaBear.",
        graph: faqGraphEs,
      }),
    );
    fs.writeFileSync(
      path.join(dist, "pricing", "index.html"),
      buildHtml({
        site: TABEAR,
        route: "/pricing/",
        title: "Pricing — TaBear desktop browser picker",
        description: "TaBear is completely free and open source for personal and work computers on Windows, macOS and Linux.",
        graph: [baseWebsite(TABEAR), basePerson()],
      }),
    );
    fs.writeFileSync(
      path.join(dist, "privacy", "index.html"),
      buildHtml({
        site: TABEAR,
        route: "/privacy/",
        title: "Privacy — TaBear stays local on your computer",
        description: "TaBear routes links locally on your device without telemetry, tracking servers or cloud accounts.",
        graph: [baseWebsite(TABEAR), basePerson()],
      }),
    );
    fs.writeFileSync(
      path.join(dist, "sitemap.xml"),
      validSitemap(TABEAR, { includeVideo: false }),
    );
    fs.writeFileSync(
      path.join(dist, "llms.txt"),
      `# TaBear\n- Requires Windows 10+\n- [Home](${TABEAR.domain}/)\n- [Spanish](${TABEAR.domain}/es/llms.txt)\n`,
    );
    fs.writeFileSync(
      path.join(dist, "es", "llms.txt"),
      `# TaBear\n- Requiere Windows 10+\n- [Inicio](${TABEAR.domain}/es/)\n- [English](${TABEAR.domain}/llms.txt)\n`,
    );
    fs.writeFileSync(
      path.join(dist, "llms-full.txt"),
      `# TaBear Full\nSource: ${TABEAR.domain}/pricing/\nSource: ${TABEAR.domain}/privacy/\n`,
    );
    const longFiller = "TaBear routes every link locally on your computer across Windows, macOS, and Linux without accounts.";
    fs.writeFileSync(path.join(dist, "index.md"), validMarkdownFile("tabear", longFiller));
    fs.writeFileSync(path.join(dist, "es", "index.md"), validMarkdownFile("tabear", longFiller));
    fs.writeFileSync(path.join(dist, "docs", "faq", "index.md"), validMarkdownFile("FAQ", longFiller));
    fs.writeFileSync(
      path.join(dist, "es", "ayuda", "preguntas-frecuentes", "index.md"),
      validMarkdownFile("Preguntas frecuentes", longFiller),
    );
    fs.writeFileSync(path.join(dist, "pricing", "index.md"), validMarkdownFile("Pricing", longFiller));
    fs.writeFileSync(path.join(dist, "privacy", "index.md"), validMarkdownFile("Privacy", longFiller));
  });

  after(() => {
    if (tmpRoot) fs.rmSync(tmpRoot, { recursive: true, force: true });
  });

  it("passes on a valid built site and fails on wrong icon/OG dimensions or missing required FAQ route", async () => {
    const clean = await verifyBuiltSites({ root: tmpRoot, sites: [TABEAR], sitemapBase: "" });
    assert.deepEqual(clean.failures, []);

    const dist = path.join(tmpRoot, "dist-tabear");
    await sharp({ create: { width: 64, height: 64, channels: 4, background: { r: 250, g: 248, b: 244, alpha: 1 } } })
      .png()
      .toFile(path.join(dist, "apple-touch-icon.png"));
    await sharp({ create: { width: 800, height: 600, channels: 4, background: { r: 20, g: 20, b: 20, alpha: 1 } } })
      .png()
      .toFile(path.join(dist, "og", "page-card.png"));
    fs.rmSync(path.join(dist, "docs", "faq", "index.html"));

    const broken = await verifyBuiltSites({ root: tmpRoot, sites: [TABEAR], sitemapBase: "" });
    assert.ok(broken.failures.some((f) => /\/apple-touch-icon\.png is 64×64, expected 180×180/.test(f)));
    assert.ok(broken.failures.some((f) => /og:image is 800×600.*must be 1200×630/.test(f)));
    assert.ok(broken.failures.some((f) => /missing required FAQ doc route: \/docs\/faq\//.test(f)));
  });
});
